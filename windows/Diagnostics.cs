using Microsoft.Web.WebView2.Core;
using System;
using System.IO;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace Studora
{
    internal sealed partial class MainWindow
    {
        internal int TestResult { get; private set; } = 99;
        bool checking;
        void EndTest(int code)
        {
            if (!test || TestResult != 99 || IsDisposed) return;
            TestResult = code;
            BeginInvoke(new Action(Close));
        }

        // Test the installed desktop client with a clean, isolated profile and no remote resources.
        void BlockRemoteAccess()
        {
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (s,e) => {
                var uri = new Uri(e.Request.Uri);
                if ((uri.Scheme == "http" || uri.Scheme == "https") && uri.Host != Program.Host)
                    e.Response = core.Environment.CreateWebResourceResponse(null, 403, "Offline test", "Content-Type: text/plain");
            };
        }

        async Task<bool> Until(string expr, int retries = 65)
        {
            for (int i = 0; i < retries; ++i) {
                if (await Eval("!!(" + expr + ")") == "true") return true;
                await Task.Delay(120);
            }
            return false;
        }

        async Task CheckApplication()
        {
            if (checking) return;
            checking = true;
            try
            {
                if (!Program.IsStudora(Program.Home + "#calisma") ||
                    Program.IsStudora("https://studora.com.tr/") ||
                    Program.IsStudora("https://studora-desktop.example.invalid/index.html") ||
                    Program.IsStudora("https://user@studora-desktop.example/index.html") ||
                    Program.IsStudora("file:///C:/") || core.Settings.AreHostObjectsAllowed)
                { EndTest(31); return; }
                if (!fullscreen || Bounds != Screen.FromControl(this).Bounds || FormBorderStyle != FormBorderStyle.None)
                { EndTest(32); return; }
                if (!await Until(@"document.querySelector('#auth') && document.querySelector('#un') &&
                       document.querySelector('#pw') && document.querySelector('#go:not([disabled])') &&
                       document.querySelector('#desk-local') && window.firebase && typeof window.runMs==='function'"))
                { EndTest(33); return; }
                if (!OnSite || !Visible || overlay.Visible || !view.Visible) { EndTest(34); return; }
                SetFullScreen(false);
                if (FormBorderStyle != FormBorderStyle.Sizable) { EndTest(40); return; }
                SetFullScreen(true);
                await Eval("document.querySelector('#desk-local').click()");
                if (!await Until("window.studoraLocal && typeof S!=='undefined' && S && !window.firebase && document.querySelector('.ss-more')?.offsetWidth"))
                { EndTest(41); return; }
                await Task.Delay(650);
                const string wide = @"(() => {
                    const card=document.getElementById('clock')?.closest('.tcard');
                    if (!card || !card.classList.contains('tr-wide') || card.dataset.timerType!=='2') return false;
                    const view=card.ownerDocument.defaultView;
                    const ring=view.getComputedStyle(card.querySelector('.tr-svg'));
                    const prefix=view.getComputedStyle(card.querySelector('#clock'),'::before').content;
                    return (ring.display==='none'||ring.visibility==='hidden') && prefix.includes('00:');
                })()";
                if (!await Until("document.querySelector('.ss-types button:last-child')")) { EndTest(60); return; }
                await Eval("document.querySelector('.ss-types button:last-child').click()");
                if (!await Until(wide)) { EndTest(61); return; }
                await Eval("document.getElementById('tgo').click()");
                if (!await Until("S.run && !S.pa")) { EndTest(42); return; }
                if (!await CheckRecovery()) { EndTest(97); return; }
                if (!CheckTaskbarProgress()) { EndTest(70); return; }
                RunAction(0);
                if (!await Until("S.run && !S.pa") || !await Until(wide)) { EndTest(78); return; }
                await Eval("document.querySelector('.ss-more').click()");
                const string menu = "Array.from(document.querySelectorAll('.ss-it')).find(el=>el.textContent.includes('Ayrı pencereye çıkar'))";
                if (!await Until(menu)) { EndTest(43); return; }
                await Eval(menu + ".click()");
                const string doc = "window.studoraWindowsPanels.get('timer')?.document";
                if (!await Until(doc + "?.querySelector('.tf-pip #tpz')?.offsetWidth",100))
                { EndTest(panels.Count>0 ? 45 : 44); return; }
                if (!panels.TryGetValue("timer",out var popup) || !popup.Visible || !popup.TopMost)
                { EndTest(46); return; }
                if (popup.FormBorderStyle != FormBorderStyle.None || popup.ClientSize != popup.Size ||
                    popup.Region == null || popup.Region.IsVisible(0,0) ||
                    !await Until(doc + ".querySelector('.tf-tools button:last-child')?.offsetWidth"))
                { EndTest(59); return; }
                if (!await Until(wide) || !await Until("window.tfOwnsClock()")) { EndTest(62); return; }
                string before = await Eval(doc + ".querySelector('#clock').textContent");
                await Task.Delay(1750);
                if (before == await Eval(doc + ".querySelector('#clock').textContent")) { EndTest(63); return; }
                // Exercise the same move and proportional resize code as pointer capture.
                var initial = popup.Bounds;
                var center = new System.Drawing.Point(initial.Left + initial.Width/2, initial.Top + initial.Height/2);
                ApplyTimerMotion(popup, false, initial, center, new System.Drawing.Point(center.X-32,center.Y-8));
                if (popup.Left != initial.Left-32 || popup.Size != initial.Size) { EndTest(64); return; }
                ApplyTimerMotion(popup, true, popup.Bounds, center, new System.Drawing.Point(center.X-55,center.Y));
                if (popup.Width != initial.Width-55 || popup.Region == null ||
                    Math.Abs((double)popup.Height/popup.Width - (double)initial.Height/initial.Width) > .01 ||
                    !await Until(wide)) { EndTest(65); return; }
                await Eval("document.querySelector('.ss-types button:first-child').click()");
                if (!await Until(@"(() => {
                    const card=document.getElementById('clock').closest('.tcard');
                    const ring=card.ownerDocument.defaultView.getComputedStyle(card.querySelector('.tr-svg'));
                    return card.dataset.timerType==='1' && ring.display!=='none' && ring.visibility==='visible';
                })()")) { EndTest(66); return; }
                await Eval("document.querySelector('.ss-types button:last-child').click()");
                if (!await Until(wide)) { EndTest(67); return; }
                int result=await CheckDesktop(popup,wide);
                if(result!=0){ EndTest(result); return; }
                await Eval(doc + ".querySelector('#tpz').click()");
                if (!await Until("S.pa && S.run")) { EndTest(47); return; }
                await Eval(doc + ".querySelector('#tpz').click()");
                if (!await Until("S.run && !S.pa")) { EndTest(48); return; }
                await Eval(doc + ".querySelector('.tf-bmain').click()");
                if (!await Until("S.brk && S.pa")) { EndTest(50); return; }
                await Eval(doc + ".querySelector('.tf-bmain').click()");
                if (!await Until("!S.brk && S.run && !S.pa")) { EndTest(51); return; }
                CheckShortcut(3);
                if (!await Until("!window.studoraWindowsPanels.get('timer') && document.querySelector('.tf #clock')?.ownerDocument===document"))
                { EndTest(52); return; }
                if (!await Until(wide) || !await Until("!window.tfOwnsClock()")) { EndTest(68); return; }
                Report("Alt+1 sayaç, Alt+2 mola, Alt+3 pencereyi geri alma ve Alt+5 tıklama geçişi doğrulandı.");
                await Task.Delay(300);
                if (panels.Count!=0 || WindowState==FormWindowState.Minimized) { EndTest(53); return; }
                await Eval("document.querySelector('.tf-tools button:last-child').click()");
                if (!await Until("document.querySelector('#p-calisma #clock') && S.run")) { EndTest(54); return; }
                if (!await Until(wide)) { EndTest(69); return; }
                await Eval("document.querySelector('#tgo').click()");
                if (!await Until("!S.run && !JSON.parse(localStorage.getItem('studora.windows.local.v1')).run")) { EndTest(55); return; }
                if (!await Until("!localStorage.getItem('studora.pc.active.v1.offline')")) { EndTest(98); return; }
                await OpenMini();
                if (mini == null || !mini.Visible || !mini.TopMost || Visible) { EndTest(37); return; }
                RestoreApp();
                ToTray();
                if (Visible) { EndTest(39); return; }
                RestoreApp();
                EndTest(0);
            }
            catch (Exception ex) { Report(ex.ToString());EndTest(49); }
        }
    }
}
