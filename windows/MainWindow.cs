using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System;
using System.Drawing;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace Studora
{
    internal sealed partial class MainWindow : Form
    {
        readonly string profile;
        readonly bool test;
        readonly NotifyIcon tray;
        readonly ContextMenuStrip menu;
        readonly Panel overlay, card;
        readonly Label message;
        readonly Button retry;
        readonly Timer pulse = new Timer { Interval = 750 };
        readonly Timer timeout = new Timer { Interval = 25000 };
        WebView2 view;
        CoreWebView2 core;
        MiniClock mini;
        bool busy, reading, closePending, allowClose, ready, forceExit, fullscreen, closeAfterInit;
        FormWindowState last = FormWindowState.Normal, beforeFull;
        Rectangle beforeBounds;

        internal MainWindow(string profile, bool test)
        {
            this.profile = profile;
            this.test = test;
            Text = "Studora • Açılıyor";
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            BackColor = Program.Background;
            AutoScaleMode = AutoScaleMode.Dpi;
            AutoScaleDimensions = new SizeF(96, 96);
            StartPosition = FormStartPosition.Manual;
            var area = Screen.FromPoint(Cursor.Position).WorkingArea;
            var width = Math.Min(1440, (int)(area.Width * 0.89));
            var height = Math.Min(1000, (int)(area.Height * 0.9));
            Size = new Size(width, height);
            MinimumSize = new Size(Math.Min(width, 540), Math.Min(height, 445));

            Location = new Point(area.Left + (area.Width - width)/2, area.Top + (area.Height - height)/2);
            SetFullScreen(true);

            overlay = new Panel { Dock = DockStyle.Fill, BackColor = BackColor };
            card = new Panel { Size = new Size(440, 272) };
            card.Controls.Add(new PictureBox { Image = Program.Logo, SizeMode = PictureBoxSizeMode.Zoom,
                Bounds = new Rectangle(176, 18, 88, 88) });
            card.Controls.Add(new Label { Text = "Studora", Bounds = new Rectangle(0, 116, 440, 43),
                Font = new Font("Segoe UI", 21, FontStyle.Bold), ForeColor = Color.White, TextAlign = ContentAlignment.MiddleCenter });
            message = new Label { Text = "Çalışma alanın açılıyor…", Bounds = new Rectangle(0, 162, 440, 53),
                Font = new Font("Segoe UI", 10), ForeColor = Color.FromArgb(203, 195, 228), TextAlign = ContentAlignment.MiddleCenter };
            retry = new Button { Text = "Tekrar dene", Visible = false, FlatStyle = FlatStyle.Flat, Cursor = Cursors.Hand,
                BackColor = Color.FromArgb(103, 72, 223), ForeColor = Color.White, Font = new Font("Segoe UI", 10, FontStyle.Bold),
                Bounds = new Rectangle(129, 225, 182, 41) };
            retry.FlatAppearance.BorderSize = 0;
            retry.Click += async (s, e) => await StartAsync();
            card.Controls.AddRange(new Control[] { message, retry });
            overlay.Controls.Add(card);
            overlay.Resize += (s, e) => CenterCard();
            Controls.Add(overlay);

            menu = new ContextMenuStrip();
            menu.Items.Add("Studora’yı aç", null, (s, e) => RestoreApp());
            menu.Items.Add("Sayacı ayrı pencereye çıkar", null, async (s, e) => {
                if (panels.TryGetValue("timer", out var win)) { win.Activate(); return; }
                RestoreApp();
                await Eval("if (typeof S!=='undefined' && S) window.tPip?.()");
            });
            menu.Items.Add("Küçük süre göstergesi", null, async (s, e) => await OpenMini());
            menu.Items.Add("Tam ekranı değiştir   F11", null, (s, e) => { RestoreApp(); SetFullScreen(!fullscreen); });
            menu.Items.Add("Arka planda çalıştır", null, (s, e) => ToTray());
            menu.Items.Add(new ToolStripSeparator());
            SetUpUpdates();
            menu.Items.Add("Çıkış", null, (s, e) => { RestoreApp(); forceExit = true; Close(); });
            tray = new NotifyIcon { Text = "Studora", Icon = Icon, ContextMenuStrip = menu, Visible = !test };
            tray.DoubleClick += (s, e) => RestoreApp();
            pulse.Tick += async (s, e) => await ReadTime();
            timeout.Tick += (s, e) => {
                if (!ready) Error("Uygulama başlatılamadı.\nKurulum dosyalarını kontrol et.", 23);
                else timeout.Stop();
            };
            Resize += (s, e) => {
                if (WindowState != FormWindowState.Minimized) last = WindowState;
            };
            Shown += async (s, e) => {
                int dark = 1;
                Program.DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int));
                if (fullscreen) Bounds = Screen.FromControl(this).Bounds;
                CenterCard();
                await StartAsync();
            };
            FormClosing += ConfirmClose;
        }

        void CenterCard() => card.Location = new Point((overlay.Width - card.Width) / 2, (overlay.Height - card.Height) / 2);

        internal void RestoreApp()
        {
            if (IsDisposed || Disposing) return;
            CloseMini();
            if (!Visible) Show();
            if (WindowState == FormWindowState.Minimized) WindowState = last;
            Activate();
            if (ready) view?.Focus();
        }

        void CloseMini()
        {
            pulse.Stop();
            if (mini != null) { mini.Dispose(); mini = null; }
        }

        void ToTray()
        {
            CloseMini();
            Hide();
        }

        async Task OpenMini()
        {
            if (!OnSite) { RestoreApp(); return; }
            if (mini != null) { mini.Activate(); return; }
            var work = Screen.FromControl(this).WorkingArea;
            mini = new MiniClock(RestoreApp);
            mini.Location = new Point(work.Right - mini.Width - 24, work.Bottom - mini.Height - 24);
            mini.Show();
            Hide();
            pulse.Start();
            await ReadTime();
        }

        // Only a bounded numeric time and two status flags leave the page.
        const string ClockScript = @"(() => {
            if (typeof S === 'undefined' || !S || !S.run) return '0,0,0';
            if (typeof window.runMs !== 'function') return null;
            return '1,' + (S.pa ? 1 : 0) + ',' + Math.floor(window.runMs()/1000);
        })()";

        async Task ReadTime()
        {
            if (reading || mini == null) return;
            reading = true;
            try
            {
                var v = (await Eval(ClockScript)).Trim('"').Split(',');
                if (mini == null) return;
                if (v.Length == 3 && long.TryParse(v[2], out var sec) && sec >= 0 && sec < 3600000)
                    mini.UpdateTime(sec, v[1] == "1", v[0] == "1");
                else mini.Unavailable();
            }
            finally { reading = false; }
        }

        bool OnSite => ready && core != null && Program.IsStudora(core.Source);
        async Task<string> Eval(string script)
        {
            try { if (OnSite) return await core.ExecuteScriptAsync(script) ?? "null"; }
            catch (Exception) { /* Navigation or renderer exit interrupted the request. */ }
            return "null";
        }

        void Error(string text, int code)
        {
            if (IsDisposed || Disposing) return;
            Text = "Studora • Bağlantı";
            timeout.Stop();
            ready = false;
            if (test) { EndTest(code); return; }
            if (mini != null) RestoreApp();
            overlay.Show();
            overlay.BringToFront();
            message.Text = text;
            retry.Show();
            retry.Focus();
        }

        async Task StartAsync()
        {
            if (busy || IsDisposed) return;
            busy = true;
            Text = "Studora • Açılıyor";
            ready = false;
            message.Text = "Çalışma alanın açılıyor…";
            retry.Hide();
            try
            {
                ReleasePanels();
                core = null;
                view?.Dispose();
                view = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = BackColor };
                Controls.Add(view);
                overlay.BringToFront();
                var env = await CoreWebView2Environment.CreateAsync(null, profile);
                if (IsDisposed || Disposing || closeAfterInit) return;
                await view.EnsureCoreWebView2Async(env);
                if (IsDisposed || Disposing || closeAfterInit) return;
                core = view.CoreWebView2;
                var settings = core.Settings;
                settings.AreHostObjectsAllowed = false;
                SetContent(core);
                settings.IsWebMessageEnabled = true;
                core.WebMessageReceived += DesktopCommand;
                if (test) BlockRemoteAccess();
                settings.IsStatusBarEnabled = false;
                settings.IsBuiltInErrorPageEnabled = false;
                settings.UserAgent += " StudoraDesktop/3.0";
                core.NavigationStarting += (s, e) => {
                    if (Program.IsStudora(e.Uri)) { if (!e.IsRedirected) ReleasePanels(); return; }
                    e.Cancel = true;
                    if (e.IsUserInitiated && !e.IsRedirected && !test) Program.OpenWebsite(e.Uri);
                };
                core.NewWindowRequested += NewPanel;
                core.PermissionRequested += (s, e) => {
                    if (!Program.IsSecurePage(e.Uri, out var origin) || origin.IdnHost != Program.Host) e.State = CoreWebView2PermissionState.Deny;
                };
                bool wasFull = fullscreen;
                core.ContainsFullScreenElementChanged += (s, e) => {
                    if (core == null) return;
                    if (core.ContainsFullScreenElement) { wasFull = fullscreen; SetFullScreen(true); }
                    else SetFullScreen(wasFull);
                };
                core.ProcessFailed += (s, e) => {
                    if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited ||
                        e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited)
                        Error("Uygulama penceresi kapandı. Tekrar deneyebilirsin.", 24);
                };
                core.DOMContentLoaded += (s, e) => {
                    if (core == null || !Program.IsStudora(core.Source)) return;
                    ready = true;
                    Text = "Studora";
                    timeout.Stop();
                    overlay.Hide();
                    view.Focus();
                };
                core.NavigationCompleted += async (s, e) => {
                    if (core == null) return;
                    if (!e.IsSuccess && e.WebErrorStatus == CoreWebView2WebErrorStatus.OperationCanceled) return;
                    if (!e.IsSuccess || e.HttpStatusCode >= 400 || !Program.IsStudora(core.Source)) {
                        Error("Uygulama dosyaları yüklenemedi.\nStudora’yı yeniden yüklemeyi dene.", 25);
                        return;
                    }
                    if (test) await CheckApplication();
                };
                timeout.Start();
                core.Navigate(Program.Home);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                Error("Microsoft Edge WebView2 bulunamadı.\nKurulum programını internet bağlantısıyla yeniden aç.", 21);
            }
            catch (Exception)
            {
                Error("Studora başlatılamadı.\nWebView2 kurulumunu kontrol edip tekrar dene.", 22);
            }
            finally
            {
                busy = false;
                if (closeAfterInit && !IsDisposed && !Disposing)
                {
                    allowClose = true;
                    BeginInvoke(new Action(Close));
                }
            }
        }

        void SetFullScreen(bool enabled)
        {
            if (fullscreen == enabled) return;
            fullscreen = enabled;
            if (enabled)
            {
                beforeFull = WindowState;
                beforeBounds = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
                var screen = Screen.FromControl(this);
                WindowState = FormWindowState.Normal;
                FormBorderStyle = FormBorderStyle.None;
                Bounds = screen.Bounds;
            }
            else
            {
                FormBorderStyle = FormBorderStyle.Sizable;
                Bounds = beforeBounds;
                WindowState = beforeFull;
            }
        }

        async void ConfirmClose(object sender, FormClosingEventArgs e)
        {
            if (allowClose || test || e.CloseReason != CloseReason.UserClosing) return;
            // The WebView2 control cannot be disposed in the middle of native initialization.
            if (busy) { e.Cancel = true; closeAfterInit = true; return; }
            if (!ready) return;
            e.Cancel = true;
            if (closePending) return;
            closePending = true;
            try
            {
                bool active = await Eval("typeof S !== 'undefined' && !!(S && S.run)") == "true";
                if (IsDisposed) return;
                if (active)
                {
                    var answer = MessageBox.Show(this, "Sayacın açık. Studora arka planda çalışmaya devam etsin mi?\n\nEvet ile pencereyi gizleyebilir, Hayır ile uygulamadan çıkabilirsin.",
                        "Studora", MessageBoxButtons.YesNoCancel, MessageBoxIcon.Question,
                        forceExit ? MessageBoxDefaultButton.Button2 : MessageBoxDefaultButton.Button1);
                    if (answer == DialogResult.Yes) { ToTray(); return; }
                    if (answer != DialogResult.No) return;
                }
                // Let the existing website's save queue finish, including a pending debounce.
                var state = await Eval(@"(() => {
                    if (typeof dirty === 'undefined' || typeof chain === 'undefined' || typeof write !== 'function') return 0;
                    window.__studoraDesktopSave = 1;
                    const done = dirty ? write() : chain;
                    Promise.resolve(done).then(() => window.__studoraDesktopSave = dirty ? 2 : 0,
                        () => window.__studoraDesktopSave = 2);
                    return 1;
                })()");
                for (int i = 0; i < 32 && state == "1"; ++i)
                {
                    await Task.Delay(125);
                    state = await Eval("window.__studoraDesktopSave");
                }
                if (IsDisposed) return;
                if ((state == "1" || state == "2") && MessageBox.Show(this,
                    "Son değişikliklerin kaydedildiği doğrulanamadı. Yine de çıkmak istiyor musun?",
                    "Studora", MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2) != DialogResult.Yes) return;
                allowClose = true;
                BeginInvoke(new Action(Close));
            }
            finally { forceExit = false; closePending = false; }
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing && !IsDisposed)
            {
                ready = false;
                ReleasePanels();
                core = null;
                CloseMini();
                stopUpdates.Cancel();
                updateTimer.Dispose();
                stopUpdates.Dispose();
                pulse.Dispose();
                timeout.Dispose();
                tray.Visible = false;
                tray.Dispose();
                menu.Dispose();
            }
            base.Dispose(disposing);
        }
    }
}
