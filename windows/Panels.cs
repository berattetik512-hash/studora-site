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
                switch (cmd)
                {
                    case "\"min\"": WindowState = FormWindowState.Minimized; break;
                    case "\"close\"": Close(); break;
                    case "\"toggle\"": SetFullScreen(!fullscreen); break;
                    case "\"window\"": SetFullScreen(false); break;
                }
            }));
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
                    FormBorderStyle = FormBorderStyle.SizableToolWindow, BackColor = Program.Background,
                    ShowInTaskbar = true, Icon = Icon, MinimumSize = new Size(265, 226),
                    ClientSize = new Size(360, Math.Min(height, area.Height - 86))
                };
                panel.Location = new Point(room ? area.Left + 18 : area.Right - panel.Width - 18,
                    Math.Max(area.Top,area.Bottom - panel.Height - 18));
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
