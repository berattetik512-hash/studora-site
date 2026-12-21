using System;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;

namespace Studora
{
    // Explorer creates a separate taskbar button for each top-level window.
    internal class ProgressForm : Form
    {
        [DllImport("user32.dll", CharSet=CharSet.Unicode)]
        static extern int RegisterWindowMessage(string name);
        static readonly int TaskbarReady = RegisterWindowMessage("TaskbarButtonCreated");
        readonly TaskbarProgress indicator = new TaskbarProgress();

        internal void SetGoalProgress(int value, bool paused) => indicator.Set(value, paused);

        protected override void WndProc(ref Message m)
        {
            if (TaskbarReady!=0 && m.Msg==TaskbarReady && !Disposing && !IsDisposed)
                indicator?.ButtonCreated(m.HWnd);
            base.WndProc(ref m);
        }

        protected override void OnHandleDestroyed(EventArgs e)
        {
            indicator?.Disconnect();
            base.OnHandleDestroyed(e);
        }
    }

    internal sealed class TaskbarProgress
    {
        [ComImport, Guid("EA1AFB91-9E28-4B86-90E9-9E9F8A5EEFAF"),
            InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        internal interface ITaskbarList3
        {
            void HrInit(); void AddTab(IntPtr hwnd); void DeleteTab(IntPtr hwnd);
            void ActivateTab(IntPtr hwnd); void SetActiveAlt(IntPtr hwnd);
            void MarkFullscreenWindow(IntPtr hwnd,[MarshalAs(UnmanagedType.Bool)]bool value);
            void SetProgressValue(IntPtr hwnd,ulong completed,ulong total);
            void SetProgressState(IntPtr hwnd,int state);
        }

        readonly Func<object> activate;
        IntPtr button;
        ITaskbarList3 shell;
        int goal = -1;
        bool paused;

        internal static object CreateShell() => Activator.CreateInstance(
            Type.GetTypeFromCLSID(new Guid("56FDF344-FD6D-11D0-958A-006097C9A090"), true));

        internal TaskbarProgress(Func<object> factory = null)
        {
            activate = factory ?? CreateShell;
        }

        internal void ButtonCreated(IntPtr hwnd)
        {
            // This message is sent again after Explorer restarts.
            Disconnect();
            button = hwnd;
            Apply();
        }

        internal void Disconnect()
        {
            button = IntPtr.Zero;
            shell = null;
        }

        internal void Set(int value, bool isPaused)
        {
            goal = value;
            paused = isPaused;
            Apply();
        }

        void Apply()
        {
            if (button==IntPtr.Zero || (shell==null && goal<=0)) return;
            try
            {
                if (shell==null)
                {
                    var candidate = activate() as ITaskbarList3;
                    if (candidate==null) { Disconnect(); return; }
                    candidate.HrInit();
                    shell = candidate;
                }
                shell.SetProgressState(button, goal<=0 ? 0 : paused ? 8 : 2);
                if (goal>0) shell.SetProgressValue(button,(ulong)goal,10000);
            }
            catch (Exception e) when (e is COMException || e is InvalidCastException ||
                e is InvalidComObjectException || e is TargetInvocationException ||
                e is TypeLoadException || e is NotSupportedException || e is UnauthorizedAccessException ||
                e is System.Security.SecurityException)
            {
                // A missing shell or unsupported interface only disables this button.
                // Avoid another COM activation on every timer tick.
                Disconnect();
            }
        }
    }
}
