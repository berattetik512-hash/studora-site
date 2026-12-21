using System;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Windows.Forms;

namespace Studora
{
    internal sealed partial class MainWindow
    {
        const int ExtendedStyle = -20;
        const long Transparent = 0x20, Layered = 0x80000;
        [DllImport("user32.dll", EntryPoint="GetWindowLongPtrW")] static extern IntPtr GetStyle(IntPtr h,int index);
        [DllImport("user32.dll", EntryPoint="SetWindowLongPtrW")] static extern IntPtr SetStyle(IntPtr h,int index, IntPtr style);
        [DllImport("user32.dll")] static extern bool SetLayeredWindowAttributes(IntPtr h,uint color,byte alpha,uint flags);
        [DllImport("user32.dll")] static extern IntPtr MonitorFromPoint(Point p,uint flags);
        [DllImport("shcore.dll")] static extern int GetDpiForMonitor(IntPtr monitor,int type,out uint x,out uint y);

        static int MonitorDpi(Screen screen)
        {
            try
            {
                var h=MonitorFromPoint(screen.Bounds.Location,2);
                if (GetDpiForMonitor(h,0,out uint x,out _)==0 && x>=96 && x<=768) return (int)x;
            }
            catch (EntryPointNotFoundException) { }
            catch (DllNotFoundException) { }
            return 96;
        }
        void ApplyLayer()
        {
            if (!panels.TryGetValue("timer",out var panel) || panel.IsDisposed || !panel.IsHandleCreated) return;
            var h=panel.Handle;
            long current=GetStyle(h,ExtendedStyle).ToInt64();
            long next=current & ~(Layered|Transparent);
            if (opacity<100 || passThrough) next |= Layered;
            if (passThrough) next |= Transparent;
            if (next!=current) SetStyle(h,ExtendedStyle,new IntPtr(next));
            if ((next & Layered)!=0) SetLayeredWindowAttributes(h,0,(byte)Math.Round(opacity*2.55),2);
            if (next!=current) panel.Invalidate(true);
        }

        string screenName;
        int savedX,savedY,savedWidth;
        void ReadPlacement()
        {
            var parts=Option("Placement")?.Split('|');
            if (parts?.Length==4 && int.TryParse(parts[1],out var x) && int.TryParse(parts[2],out var y) &&
                int.TryParse(parts[3],out var w) && x>=0 && x<=10000 && y>=0 && y<=10000 && w>0 && w<=32768)
            { screenName=parts[0]; savedX=x; savedY=y; savedWidth=w; }
        }
        static int Relative(int delta,int span) => span<=0 ? 0 : Math.Max(0,Math.Min(10000,(int)Math.Round(10000.0*delta/span)));
        void Remember(Form panel)
        {
            if (panel.IsDisposed || !panel.Visible || panel.WindowState!=FormWindowState.Normal) return;
            var screen=Screen.FromControl(panel);
            var area=screen.WorkingArea;
            screenName=screen.DeviceName;
            savedX=Relative(panel.Left-area.Left,area.Width-panel.Width);
            savedY=Relative(panel.Top-area.Top,area.Height-panel.Height);
            savedWidth=(int)Math.Round(panel.Width*96.0/MonitorDpi(screen));
            Store("Placement",string.Join("|",screenName,savedX,savedY,savedWidth));
        }
        static Rectangle FitIn(Rectangle area,int width,int ratio,int x,int y)
        {
            int max=Math.Min(area.Width,area.Height*1000/ratio);
            width=Math.Max(1,Math.Min(max,Math.Max(265,width)));
            int height=Math.Max(1,(int)Math.Round(width*ratio/1000.0));
            return new Rectangle(area.X+(int)Math.Round((area.Width-width)*x/10000.0),
                area.Y+(int)Math.Round((area.Height-height)*y/10000.0),width,height);
        }
        void RestorePosition(Form panel)
        {
            if (savedWidth<=0) return;
            var screen=Array.Find(Screen.AllScreens,s=>s.DeviceName==screenName) ?? Screen.FromControl(this);
            int width=(int)Math.Round(savedWidth*MonitorDpi(screen)/96.0);
            var bounds=FitIn(screen.WorkingArea,width,panel.Tag is int r?r:1200,savedX,savedY);
            panel.MinimumSize=new Size(Math.Min(265,bounds.Width),1);
            if (panel.Bounds!=bounds) panel.Bounds=bounds;
        }
        void ResetPlacement()
        {
            savedWidth=0;
            Store("Placement","");
            if (!panels.TryGetValue("timer",out var p) || p.IsDisposed) return;
            passThrough=false;
            ApplyLayer();
            var area=Screen.FromControl(this).WorkingArea;
            p.Bounds=FitIn(area,400,p.Tag is int r?r:1200,10000,10000);
            p.Location=new Point(Math.Max(area.Left,p.Left-18),Math.Max(area.Top,p.Top-18));
            Remember(p);
        }
        void DisplayChanged(object sender,EventArgs e)
        {
            if (!desktopReady || !IsHandleCreated) return;
            try { BeginInvoke(new Action(()=>{
                if (!desktopReady || !panels.TryGetValue("timer",out var p) || p.IsDisposed) return;
                if(savedWidth>0) RestorePosition(p);
                else FitTimer(p,p.Width);
            })); } catch (InvalidOperationException) { }
        }
        static Point ClampPoint(Rectangle area,Size size,int x,int y,int distance)
        {
            int Clamp(int a,int b,int v) => v<=a+distance || b<=a ? a : v>=b-distance ? b : v;
            return new Point(Clamp(area.Left,area.Right-size.Width,x),Clamp(area.Top,area.Bottom-size.Height,y));
        }
    }
}
