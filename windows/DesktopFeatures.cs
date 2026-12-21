using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Win32;

namespace Studora
{
    internal sealed partial class MainWindow
    {
        const string OptionsKey = @"Software\Studora\Desktop";
        const string StartupKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
        static string StartupPath => "\"" + Application.ExecutablePath + "\"";
        bool autoHide, passThrough, desktopReady;
        bool snap = true, shortcuts = true, notices = true;
        int opacity = 100, goal = -1;
        bool paused;
        readonly int[] levels = {100,90,75,60,45};
        // Use the top digit row so the same keys work on laptops without a number pad.
        const uint AltNoRepeat = 0x0001 | 0x4000;
        const int HotKeyMessage = 0x0312;
        static Keys ShortcutKey(int index) => (Keys)((int)Keys.D1 + index);
        bool TestShortcuts => test && Environment.GetEnvironmentVariable("RUNNER_ENVIRONMENT")=="github-hosted"
            && Environment.GetEnvironmentVariable("GITHUB_ACTIONS")=="true";
        readonly List<ToolStripMenuItem> actions = new List<ToolStripMenuItem>();
        readonly HashSet<int> registered = new HashSet<int>();
        const int FirstKey = 0x5340;

        string Option(string name)
        {
            if (!test)
                try { using (var k = Registry.CurrentUser.OpenSubKey(OptionsKey)) return k?.GetValue(name) as string; }
                catch { }
            return null;
        }
        void Store(string name, string value)
        {
            if (test) return;
            try { using (var k = Registry.CurrentUser.CreateSubKey(OptionsKey)) k.SetValue(name,value); }
            catch { tray.ShowBalloonTip(4000,"Studora","Tercihler bu oturum için geçerli.", ToolTipIcon.Info); }
        }
        static bool StartsWithWindows()
        {
            try { using (var k = Registry.CurrentUser.OpenSubKey(StartupKey))
                return string.Equals(k?.GetValue("Studora") as string,StartupPath,StringComparison.OrdinalIgnoreCase); }
            catch { return false; }
        }
        internal static bool SetStartup(bool enable)
        {
            try
            {
                using (var k = Registry.CurrentUser.CreateSubKey(StartupKey))
                {
                    string value = k.GetValue("Studora") as string;
                    if (value != null && !string.Equals(value,StartupPath,StringComparison.OrdinalIgnoreCase)) return false;
                    if (enable) k.SetValue("Studora", StartupPath);
                    else k.DeleteValue("Studora",false);
                }
                return true;
            }
            catch { return false; }
        }

        void SetupDesktop()
        {
            autoHide = Option("HideControls") == "1";
            snap = Option("Snap") != "0";
            shortcuts = Option("Shortcuts") != "0";
            notices = Option("Notify") != "0";
            if (int.TryParse(Option("Opacity"),out int value) && Array.IndexOf(levels,value)>=0) opacity = value;
            ReadPlacement();
            var options = new ToolStripMenuItem("Windows ayarları");
            var choices = options.DropDownItems;
            void Switch(string title, string name, Func<bool> get, Action<bool> set)
            {
                var item = new ToolStripMenuItem(title) { Checked = get() };
                item.Click += (s,e) => {
                    set(!get());
                    item.Checked = get();
                    if (name != null) Store(name,item.Checked?"1":"0");
                };
                choices.Add(item);
            }
            Switch("Windows ile başlat",null,StartsWithWindows,b=>{
                if (!test && !SetStartup(b))
                    MessageBox.Show("Windows başlangıç ayarı değiştirilemedi.", "Studora");
            });
            Switch("Mola ve hedef bildirimleri","Notify",()=>notices,b=>notices=b);
            Switch("Genel klavye kısayolları","Shortcuts",()=>shortcuts,b=>{ shortcuts=b; BindKeys(); });
            choices.Add(new ToolStripSeparator());
            Switch("Ekran kenarlarına hizala","Snap",()=>snap,b=>snap=b);
            Switch("Fare uzaktayken düğmeleri gizle","HideControls",()=>autoHide,b=>{autoHide=b; ApplyOptions();});
            var opacityMenu = new ToolStripMenuItem("Sayaç opaklığı");
            foreach (int level in levels)
            {
                var entry = new ToolStripMenuItem("%"+level) { Checked = opacity == level };
                entry.Click += (s,e)=>{
                    opacity = level;
                    Store("Opacity",level.ToString());
                    foreach (ToolStripMenuItem option in opacityMenu.DropDownItems) option.Checked = option == entry;
                    ApplyLayer();
                };
                opacityMenu.DropDownItems.Add(entry);
            }
            choices.Add(opacityMenu);
            choices.Add("Sayaç konumunu sıfırla",null,(s,e)=>ResetPlacement());
            menu.Items.Insert(1,options);
            string[] names = {"Başlat / Duraklat / Sürdür","Mola ver / Bitir","Sayacı dışarı çıkar / geri al",
                "Ortam seslerini aç / kapat","Tıklamaları arkaya geçir"};
            for (int i=0;i<names.Length;i++)
            {
                int index=i;
                var item = new ToolStripMenuItem(names[i]);
                item.Click += (s,e) => RunAction(index);
                actions.Add(item);
                menu.Items.Insert(i+1,item);
            }
            menu.Items.Insert(1,new ToolStripSeparator());
            menu.Items.Insert(7,new ToolStripSeparator());
            menu.Opening += (s,e)=> {
                actions[4].Checked=passThrough;
                actions[4].Enabled=panels.ContainsKey("timer");
            };
            tray.BalloonTipClicked += (s,e)=>RestoreApp();
            SystemEvents.DisplaySettingsChanged += DisplayChanged;
            desktopReady=true;
            if (IsHandleCreated) BindKeys();
        }
        void ApplyOptions() => _ = Eval("window.studoraPC?.controls("+(autoHide?"true":"false")+")");
        void RunAction(int index)
        {
            if (!OnSite || IsDisposed || Disposing) return;
            if (index == 4)
            {
                if (panels.ContainsKey("timer")) { passThrough=!passThrough; ApplyLayer(); }
                return;
            }
            if (index == 2)
            {
                if (panels.TryGetValue("timer",out var panel)) { if (!panel.IsDisposed) panel.Close(); return; }
                RestoreApp();
            }
            string[] names={"play","break","panel","audio"};
            _ = Eval("window.studoraPC?.command('"+names[index]+"')");
        }
        [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr hwnd,int id,uint flags,uint key);
        [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr hwnd,int id);
        void ClearKeys()
        {
            if (IsHandleCreated) foreach(int i in registered) UnregisterHotKey(Handle,FirstKey+i);
            registered.Clear();
        }
        void BindKeys()
        {
            ClearKeys();
            for (int i=0;i<actions.Count;i++)
            {
                string label="Alt+"+(i+1);
                bool ok=shortcuts && (!test || TestShortcuts) &&
                    RegisterHotKey(Handle,FirstKey+i,AltNoRepeat,(uint)ShortcutKey(i));
                if (ok) registered.Add(i);
                actions[i].ShortcutKeyDisplayString = !shortcuts ? "" : ok ? label : label+" kullanılamıyor";
            }
        }
        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            if (desktopReady) BindKeys();
        }
        protected override void OnHandleDestroyed(EventArgs e)
        {
            if (desktopReady) ClearKeys();
            base.OnHandleDestroyed(e);
        }
        void ShutdownDesktop()
        {
            desktopReady=false;
            SystemEvents.DisplaySettingsChanged -= DisplayChanged;
            ClearKeys();
            if (taskbar!=null) { Marshal.ReleaseComObject(taskbar); taskbar=null; }
        }
        bool HandleDesktopMessage(string cmd)
        {
            if (cmd.StartsWith("\"goal:",StringComparison.Ordinal))
            {
                var parts=cmd.Trim('"').Split(':');
                if (parts.Length==3 && int.TryParse(parts[1],out var n) && n>=-1 && n<=10000 &&
                    (parts[2]=="0" || parts[2]=="1"))
                {
                    goal=n; paused=parts[2]=="1";
                    Progress();
                }
                return true;
            }
            string body;
            switch(cmd)
            {
                case "\"break-ready\"": body="25 dakika doldu. Mola zamanı!"; break;
                case "\"break-ended\"": body="Mola süren doldu."; break;
                case "\"session-complete\"": body="Oturum hedefine ulaştın!"; break;
                case "\"day-complete\"": body="Bugünkü çalışma hedefine ulaştın!"; break;
                default:return false;
            }
            if (notices && !test) tray.ShowBalloonTip(6000,"Studora",body,ToolTipIcon.Info);
            return true;
        }

        [ComImport,Guid("EA1AFB91-9E28-4B86-90E9-9E9F8A5EEA84"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        interface ITaskbarList3
        {
            void HrInit(); void AddTab(IntPtr hwnd); void DeleteTab(IntPtr hwnd);
            void ActivateTab(IntPtr hwnd); void SetActiveAlt(IntPtr hwnd);
            void MarkFullscreenWindow(IntPtr hwnd,[MarshalAs(UnmanagedType.Bool)]bool value);
            void SetProgressValue(IntPtr hwnd,ulong completed,ulong total);
            void SetProgressState(IntPtr hwnd,int state);
        }
        ITaskbarList3 taskbar;
        [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int RegisterWindowMessage(string name);
        static readonly int TaskbarReady=RegisterWindowMessage("TaskbarButtonCreated");
        void Progress()
        {
            if (!desktopReady || !IsHandleCreated) return;
            try
            {
                if (taskbar==null)
                {
                    if (goal<0) return;
                    var type=Type.GetTypeFromCLSID(new Guid("56FDF344-FD6D-11D0-958A-006097C9A090"));
                    taskbar=(ITaskbarList3)Activator.CreateInstance(type);
                    taskbar.HrInit();
                }
                void ShowProgress(IntPtr hwnd)
                {
                    taskbar.SetProgressState(hwnd,goal<=0 ? 0 : paused ? 8 : 2);
                    if (goal>0) taskbar.SetProgressValue(hwnd,(ulong)goal,10000);
                }
                ShowProgress(Handle);
                if (panels.TryGetValue("timer",out var panel) && panel.IsHandleCreated) ShowProgress(panel.Handle);
            }
            catch (COMException) { taskbar=null; }
        }
        protected override void WndProc(ref Message m)
        {
            if (desktopReady && m.Msg==HotKeyMessage)
            {
                int i=m.WParam.ToInt32()-FirstKey;
                if (registered.Contains(i)) { RunAction(i); return; }
            }
            if (desktopReady && m.Msg==TaskbarReady && TaskbarReady!=0) { taskbar=null; Progress(); }
            base.WndProc(ref m);
        }
    }
}
