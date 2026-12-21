using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;

namespace Studora
{
    internal static class Program
    {
        internal const string Host = "studora-desktop.example";
        internal const string Home = "https://" + Host + "/index.html";
        internal const string PanelUrl = "https://" + Host + "/panel.html";
        internal static readonly Color Background = Color.FromArgb(18, 15, 33);
        internal static readonly Image Logo = ReadLogo();

        [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
        static extern int SetCurrentProcessExplicitAppUserModelID(string id);

        [DllImport("dwmapi.dll")]
        internal static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

        static Image ReadLogo()
        {
            using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("Studora.Logo.png"))
            using (var img = Image.FromStream(s)) return new Bitmap(img);
        }

        internal static bool IsSecurePage(string value, out Uri uri)
        {
            return Uri.TryCreate(value, UriKind.Absolute, out uri)
                && uri.Scheme == Uri.UriSchemeHttps && uri.IsDefaultPort
                && uri.UserInfo.Length == 0 && uri.HostNameType == UriHostNameType.Dns;
        }

        internal static bool IsStudora(string value)
        {
            return IsSecurePage(value, out var uri) &&
                uri.IdnHost == Host && (uri.AbsolutePath == "/index.html" || uri.AbsolutePath == "/local.html");
        }

        internal static void OpenWebsite(string value)
        {
            if (!IsSecurePage(value, out var uri) || uri.IdnHost == Host) return;
            try { Process.Start(new ProcessStartInfo(uri.AbsoluteUri) { UseShellExecute = true }); }
            catch { MessageBox.Show("Bağlantı açılamadı. Varsayılan tarayıcını kontrol et.", "Studora"); }
        }

        [STAThread]
        static int Main(string[] args)
        {
            SetCurrentProcessExplicitAppUserModelID("Studora.Desktop.Windows");
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            bool test = args.Length == 1 && args[0] == "--self-test";
            string profile = test ? Path.Combine(Path.GetTempPath(), "Studora-Test-" + Guid.NewGuid().ToString("N"))
                : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Studora", "WebView2");
            string name = test ? null : @"Local\Studora.Desktop.Activate.v1";
            using (var signal = new EventWaitHandle(false, EventResetMode.AutoReset, name, out var first))
            {
                if (!test && !first) { signal.Set(); return 0; }
                using (var form = new MainWindow(profile, test))
                {
                    var handle = form.Handle;
                    var listener = ThreadPool.RegisterWaitForSingleObject(signal, (state, timeout) =>
                    {
                        try { form.BeginInvoke(new Action(form.RestoreApp)); }
                        catch (InvalidOperationException) { }
                    }, null, Timeout.Infinite, false);
                    try { Application.Run(form); }
                    finally { listener.Unregister(null); }
                    return test ? form.TestResult : 0;
                }
            }
        }
    }
}
