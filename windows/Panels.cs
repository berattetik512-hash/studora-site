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
        Form movingPanel;
        int pendingRatio;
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
                if (IsDisposed || Disposing || !OnSite || HandleDesktopMessage(cmd)) return;
                if (panels.TryGetValue("timer", out var timer) && !timer.IsDisposed)
                {
                    if (cmd == "\"move-timer\"" || cmd == "\"size-timer\"")
                        DragTimer(timer,cmd == "\"size-timer\"");
                    const string prefix = "\"timer-ratio:";
                    if (cmd.StartsWith(prefix, StringComparison.Ordinal) &&
                        int.TryParse(cmd.Substring(prefix.Length).TrimEnd('"'),out var ratio) &&
                        ratio >= 250 && ratio <= 5000)
                    {
                        // Let a type/break transition finish without changing the HWND under a drag.
                        if (movingPanel==timer) pendingRatio=ratio;
                        else SetTimerRatio(timer,ratio);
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

        void SetTimerRatio(Form panel,int ratio)
        {
            bool first=panel.Tag==null;
            panel.Tag=ratio;
            if(first && savedWidth>0) RestorePosition(panel);
            else FitTimer(panel,panel.Width);
        }

        static void FitTimer(Form panel, int width)
        {
            int ratio = panel.Tag is int r ? r : 1200;
            var area = Screen.FromControl(panel).WorkingArea;
            width = Math.Max(265,Math.Min(width,Math.Min(area.Width,area.Height*1000/ratio)));
            int height = (int)Math.Round(width*ratio/1000.0);
            var next = new Rectangle(Math.Max(area.Left,Math.Min(panel.Left,area.Right-width)),
                Math.Max(area.Top,Math.Min(panel.Top,area.Bottom-height)),width,height);
            if (panel.Bounds != next) panel.Bounds = next;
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

        // A single pointer capture per drag, released on mouse-up, focus loss or disposal.
        // No 15 ms Forms timer and no size/region work when the pointer is stationary.
        void DragTimer(Form panel, bool resize)
        {
            if (!panel.Visible || panel.Capture || (Control.MouseButtons & MouseButtons.Left)==0) return;
            movingPanel=panel;
            pendingRatio=0;
            var start = Cursor.Position;
            var bounds = panel.Bounds;
            Point last = start;
            void Stop(object sender, EventArgs args)
            {
                panel.MouseMove -= MovePointer;
                panel.MouseUp -= Stop;
                panel.MouseCaptureChanged -= Stop;
                panel.Disposed -= Stop;
                if (!panel.IsDisposed && panel.Capture) panel.Capture = false;
                if (movingPanel==panel)
                {
                    movingPanel=null;
                    int ratio=pendingRatio;
                    pendingRatio=0;
                    if(ratio!=0 && !panel.IsDisposed) SetTimerRatio(panel,ratio);
                }
                Remember(panel);
            }
            void MovePointer(object sender, MouseEventArgs args)
            {
                if (!panel.Capture || (args.Button & MouseButtons.Left)==0) { Stop(sender,args); return; }
                var pos = Cursor.Position;
                if (pos == last) return;
                last = pos;
                ApplyTimerMotion(panel, resize, bounds, start, pos);
            }
            panel.MouseMove += MovePointer;
            panel.MouseUp += Stop;
            panel.MouseCaptureChanged += Stop;
            panel.Disposed += Stop;
            panel.Capture = true;
            if (!panel.Capture) Stop(panel,EventArgs.Empty);
        }

        void ApplyTimerMotion(Form panel, bool resize, Rectangle bounds, Point start, Point pos)
        {
            int dx = pos.X-start.X, dy = pos.Y-start.Y;
            if (resize)
            {
                int width = bounds.Width + (Math.Abs(dx)>=Math.Abs(dy) ? dx : dy*bounds.Width/bounds.Height);
                if (width != panel.Width) FitTimer(panel,width);
                return;
            }
            var area = Screen.FromPoint(pos).WorkingArea;
            var next = ClampPoint(area,panel.Size,bounds.Left+dx,bounds.Top+dy,
                snap ? Math.Max(12,panel.DeviceDpi/8) : 0);
            if (panel.Location != next) panel.Location = next;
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
                panel = new ProgressForm {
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
                    RestorePosition(panel);
                    panel.DpiChanged += (a,b) => {
                        if (panel.IsDisposed || !(panel.Tag is int)) return;
                        int next=(int)Math.Round(panel.Width*(double)b.DeviceDpiNew/b.DeviceDpiOld);
                        panel.BeginInvoke(new Action(()=>{
                            if(panel.IsDisposed) return;
                            FitTimer(panel,next);
                            Remember(panel);
                        }));
                    };
                    panel.SizeChanged += (a,b) => RoundTimer(panel);
                    RoundTimer(panel);
                }
                panels.Add(kind,panel);
                var child = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = BackColor };
                panel.Controls.Add(child);
                bool closing = false;
                panel.FormClosed += (a,b) => {
                    panels.Remove(kind);
                    if(!room) passThrough=false;
                    if (panels.Count == 0 && !Disposing && !IsDisposed && !allowClose &&
                        WindowState == FormWindowState.Minimized) RestoreApp();
                };
                panel.FormClosing += async (a,b) => {
                    if (!room && !closing) Remember(panel);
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
                    if(!room) { ApplyLayer(); Progress(); }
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
            if(panels.TryGetValue("timer",out var timer)) Remember(timer);
            passThrough=false;
            foreach (var item in new List<Form>(panels.Values)) item.Dispose();
            panels.Clear();
        }
    }
}
