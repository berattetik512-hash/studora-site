using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Studora
{
    internal sealed partial class MainWindow
    {
        readonly Dictionary<string, Form> panels = new Dictionary<string, Form>();
        static void SetContent(CoreWebView2 page)
        {
            page.SetVirtualHostNameToFolderMapping(Program.Host, Path.Combine(Application.StartupPath,"ui"),
                CoreWebView2HostResourceAccessKind.Deny);
            page.Settings.AreHostObjectsAllowed = false;
            page.Settings.IsStatusBarEnabled = false;
            page.Settings.IsBuiltInErrorPageEnabled = false;
        }

        void DesktopCommand(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            if (!OnSite || !Program.IsStudora(e.Source)) return;
            var cmd = e.WebMessageAsJson;
            BeginInvoke(new Action(() => {
                if (IsDisposed || Disposing || !OnSite) return;
                if (panels.TryGetValue("timer", out var timer) && !timer.IsDisposed)
                {
                    if (cmd == "\"move-timer\"" || cmd == "\"size-timer\"")
                        DragTimer(timer,cmd == "\"size-timer\"");
                    const string prefix = "\"timer-ratio:";
                    if (cmd.StartsWith(prefix, StringComparison.Ordinal) &&
                        int.TryParse(cmd.Substring(prefix.Length).TrimEnd('"'),out var ratio) &&
                        ratio >= 250 && ratio <= 5000)
                    {
                        timer.Tag = ratio;
                        FitTimer(timer,timer.Width);
                    }
                }
                switch (cmd)
                {
                    case "\"min\"": WindowState = FormWindowState.Minimized; break;
                    case "\"close\"": Close(); break;
                    case "\"toggle\"": SetFullScreen(!fullscreen); break;
                    case "\"window\"": SetFullScreen(false); break;
                }
            }));
        }

        static void FitTimer(Form panel, int width)
        {
            int ratio = panel.Tag is int r ? r : 1200;
            var area = Screen.FromControl(panel).WorkingArea;
            width = Math.Max(265,Math.Min(width,Math.Min(area.Width,area.Height*1000/ratio)));
            int height = (int)Math.Round(width*ratio/1000.0);
            panel.Bounds = new Rectangle(Math.Max(area.Left,Math.Min(panel.Left,area.Right-width)),
                Math.Max(area.Top,Math.Min(panel.Top,area.Bottom-height)),width,height);
        }

        static void RoundTimer(Form panel)
        {
            int d = Math.Max(12, panel.Width/10);
            using (var path = new System.Drawing.Drawing2D.GraphicsPath())
            {
                path.AddArc(0,0,d,d,180,90);
                path.AddArc(panel.Width-d,0,d,d,270,90);
                path.AddArc(panel.Width-d,panel.Height-d,d,d,0,90);
                path.AddArc(0,panel.Height-d,d,d,90,90);
                path.CloseFigure();
                panel.Region = new Region(path);
            }
        }

        static void DragTimer(Form panel, bool resize)
        {
            if (!panel.Visible || (Control.MouseButtons & MouseButtons.Left)==0) return;
            var start = Cursor.Position;
            var bounds = panel.Bounds;
            var tick = new Timer { Interval = 15 };
            tick.Tick += (a,b) => {
                if (panel.IsDisposed || (Control.MouseButtons & MouseButtons.Left)==0)
                {
                    tick.Dispose();
                    return;
                }
                var pos = Cursor.Position;
                int dx = pos.X-start.X, dy = pos.Y-start.Y;
                if (resize)
                    FitTimer(panel,bounds.Width+(Math.Abs(dx)>=Math.Abs(dy) ? dx : dy*bounds.Width/bounds.Height));
                else
                {
                    var area = Screen.FromPoint(pos).WorkingArea;
                    panel.Location = new Point(Math.Max(area.Left,Math.Min(area.Right-panel.Width,bounds.Left+dx)),
                        Math.Max(area.Top,Math.Min(area.Bottom-panel.Height,bounds.Top+dy)));
                }
            };
            tick.Start();
        }

        async void NewPanel(object sender, CoreWebView2NewWindowRequestedEventArgs e)
        {
            bool room = e.Name == "Studora_room";
            string kind = room ? "room" : "timer";
            if (!OnSite || e.Uri != Program.PanelUrl || (!room && e.Name != "Studora_timer") ||
                !Program.IsStudora(e.OriginalSourceFrameInfo?.Source))
            {
                e.Handled = true;
                if (e.IsUserInitiated && !test) Program.OpenWebsite(e.Uri);
                return;
            }
            if (panels.TryGetValue(kind, out var previous)) { e.Handled = true; previous.Activate(); return; }
            var deferral = e.GetDeferral();
            Form panel = null;
            try
            {
                var area = Screen.FromControl(this).WorkingArea;
                int height = room ? 480 : Math.Max(270, Math.Min(610, (int)e.WindowFeatures.Height));
                panel = new Form {
                    Text = room ? "Studora • Çalışma odası" : "Studora • Sayaç",
                    StartPosition = FormStartPosition.Manual, TopMost = true,
                    FormBorderStyle = room ? FormBorderStyle.SizableToolWindow : FormBorderStyle.None, BackColor = Program.Background,
                    ShowInTaskbar = true, Icon = Icon, MinimumSize = new Size(265, 226),
                    ClientSize = new Size(room ? 360 : 400, Math.Min(height, area.Height - 86))
                };
                panel.Location = new Point(room ? area.Left + 18 : area.Right - panel.Width - 18,
                    Math.Max(area.Top,area.Bottom - panel.Height - 18));
                if (!room)
                {
                    panel.MinimumSize = new Size(265, 1);
                    panel.SizeChanged += (a,b) => RoundTimer(panel);
                    RoundTimer(panel);
                }
                panels.Add(kind,panel);
                var child = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = BackColor };
                panel.Controls.Add(child);
                bool closing = false;
                panel.FormClosed += (a,b) => {
                    panels.Remove(kind);
                    if (panels.Count == 0 && !Disposing && !IsDisposed && !allowClose &&
                        WindowState == FormWindowState.Minimized) RestoreApp();
                };
                panel.FormClosing += async (a,b) => {
                    if (closing || Disposing || IsDisposed || b.CloseReason != CloseReason.UserClosing) return;
                    b.Cancel = true;
                    closing = true;
                    // Move the real clock or room back into its original document before the HWND disappears.
                    await Eval("window.studoraWindowsPanels?.detach('" + kind + "')");
                    if (!panel.IsDisposed) panel.BeginInvoke(new Action(panel.Close));
                };
                var nativeHandle = panel.Handle;
                int dark=1;
                Program.DwmSetWindowAttribute(nativeHandle,20,ref dark,sizeof(int));
                await child.EnsureCoreWebView2Async(core.Environment);
                if (IsDisposed || Disposing || panel.IsDisposed) { e.Handled = true; return; }
                var page = child.CoreWebView2;
                page.Settings.IsWebMessageEnabled = false;
                page.NewWindowRequested += (a,b) => b.Handled=true;
                page.PermissionRequested += (a,b) => b.State=CoreWebView2PermissionState.Deny;
                page.NavigationStarting += (a,b) => {
                    if (b.Uri != Program.PanelUrl && b.Uri != "about:blank") b.Cancel = true;
                };
                page.WindowCloseRequested += (a,b) => {
                    if (!panel.IsDisposed && !closing) panel.BeginInvoke(new Action(panel.Close));
                };
                page.NavigationCompleted += (a,b) => {
                    if (panel.IsDisposed || !b.IsSuccess || page.Source != Program.PanelUrl) return;
                    panel.Show();
                    panel.Activate();
                };
                e.NewWindow = page;
                SetContent(page);
            }
            catch
            {
                e.Handled = true;
                panels.Remove(kind);
                panel?.Dispose();
                if (test) EndTest(58);
            }
            finally { deferral.Complete(); }
        }

        void ReleasePanels()
        {
            foreach (var item in new List<Form>(panels.Values)) item.Dispose();
            panels.Clear();
        }
    }
}
