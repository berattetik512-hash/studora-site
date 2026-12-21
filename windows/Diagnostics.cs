using System;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace Studora
{
    internal sealed partial class MainWindow
    {
        // The test profile is always separate. No credentials or real study sessions are used.
        internal int TestResult { get; private set; } = 99;
        bool checking;
        void EndTest(int code)
        {
            if (!test || TestResult != 99 || IsDisposed) return;
            TestResult = code;
            BeginInvoke(new Action(Close));
        }

        async Task CheckApplication()
        {
            if (checking) return;
            checking = true;
            try
            {
                if (!Program.IsStudora(Program.Home + "#calisma") ||
                    Program.IsStudora("https://studora.com.tr.invalid/") ||
                    Program.IsStudora("http://studora.com.tr/") ||
                    Program.IsStudora("https://user@studora.com.tr/") ||
                    Program.IsStudora("https://studora.com.tr:8443/") ||
                    Program.IsStudora("file:///C:/") ||
                    core.Settings.AreHostObjectsAllowed || core.Settings.IsWebMessageEnabled)
                { EndTest(31); return; }
                if (MiniClock.Format(0) != "00:00" || MiniClock.Format(3599) != "59:59" ||
                    MiniClock.Format(3611) != "1:00:11") { EndTest(32); return; }

                const string probe = @"!!(document.querySelector('#auth') && document.querySelector('#un')
                    && document.querySelector('#pw') && document.querySelector('#go:not([disabled])')
                    && document.querySelector('#clock') && typeof window.runMs === 'function'
                    && document.querySelector('#apk-card')?.hidden)";
                for (int i = 0; i < 60 && await Eval(probe) != "true"; i++) await Task.Delay(250);
                if (await Eval(probe) != "true") { EndTest(33); return; }
                if (!OnSite || !Visible || overlay.Visible || !view.Visible) { EndTest(34); return; }
                // Exercise the real reader against block-scoped sample values, without starting a timer.
                var sample = await Eval("((S, window) => " + ClockScript + ")({run:1, pa:1}, {runMs:()=>3611123})");
                if (sample != "\"1,1,3611\"") { EndTest(35); return; }
                if (await Eval(ClockScript) != "\"0,0,0\"") { EndTest(36); return; }
                await OpenMini();
                if (mini == null || !mini.Visible || !mini.TopMost || Visible) { EndTest(37); return; }
                mini.UpdateTime(3611, true, true);
                RestoreApp();
                if (!Visible || mini != null) { EndTest(38); return; }
                ToTray();
                if (Visible) { EndTest(39); return; }
                RestoreApp();
                SetFullScreen(true);
                SetFullScreen(false);
                if (FormBorderStyle != FormBorderStyle.Sizable) { EndTest(40); return; }
                EndTest(0);
            }
            catch { EndTest(49); }
        }
    }
}
