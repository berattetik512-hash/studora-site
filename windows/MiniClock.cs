using System;
using System.Drawing;
using System.Windows.Forms;

namespace Studora
{
    // Read-only. The website remains the single source of timer and break state.
    internal sealed class MiniClock : Form
    {
        readonly Label caption, time;
        Point dragStart, original;
        bool dragging;

        internal MiniClock(Action open)
        {
            Text = "Studora • Mini sayaç";
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.Manual;
            ShowInTaskbar = false;
            TopMost = true;
            BackColor = Program.Background;
            AutoScaleMode = AutoScaleMode.Dpi;
            AutoScaleDimensions = new SizeF(96, 96);
            ClientSize = new Size(254, 84);
            var logo = new PictureBox { Image = Program.Logo, SizeMode = PictureBoxSizeMode.Zoom,
                Bounds = new Rectangle(14, 22, 40, 40), AccessibleName = "Studora" };
            caption = new Label { Text = "Studora", ForeColor = Color.FromArgb(198,182,255),
                Font = new Font("Segoe UI", 9, FontStyle.Bold), Bounds = new Rectangle(65, 12, 146, 21) };
            time = new Label { Text = "00:00", Font = new Font("Segoe UI", 19, FontStyle.Bold),
                Bounds = new Rectangle(61, 31, 155, 44), ForeColor = Color.White };
            var back = new Button { Text = "↗", AccessibleName = "Studora'ya dön", FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI Symbol", 15), ForeColor = Color.White, Cursor = Cursors.Hand,
                Bounds = new Rectangle(209, 23, 36, 38), BackColor = Color.FromArgb(50, 41, 79) };
            back.FlatAppearance.BorderSize = 0;
            back.Click += (s, e) => open();
            Controls.AddRange(new Control[] { logo, caption, time, back });
            foreach (Control c in new Control[] { this, logo, caption, time })
            {
                c.MouseDown += (s, e) => {
                    if (e.Button != MouseButtons.Left) return;
                    dragStart = Cursor.Position;
                    original = Location;
                    dragging = true;
                };
                c.MouseMove += (s, e) => {
                    if (!dragging || e.Button != MouseButtons.Left) return;
                    var p = Cursor.Position;
                    Location = new Point(original.X + p.X - dragStart.X, original.Y + p.Y - dragStart.Y);
                };
                c.MouseUp += (s, e) => { dragging = false; Fit(); };
                c.DoubleClick += (s, e) => open();
            }
            FormClosing += (s, e) => {
                if (e.CloseReason == CloseReason.UserClosing) { e.Cancel = true; open(); }
            };
            KeyPreview = true;
            KeyDown += (s, e) => { if (e.KeyCode == Keys.Escape) open(); };
            Shown += (s, e) => {
                int rounded = 2;
                Program.DwmSetWindowAttribute(Handle, 33, ref rounded, sizeof(int));
                Fit();
            };
        }

        internal void Fit()
        {
            var r = Screen.FromControl(this).WorkingArea;
            Left = Math.Max(r.Left, Math.Min(r.Right - Width, Left));
            Top = Math.Max(r.Top, Math.Min(r.Bottom - Height, Top));
        }

        internal static string Format(long seconds) =>
            seconds < 3600 ? $"{seconds / 60:00}:{seconds % 60:00}" :
            $"{seconds / 3600}:{seconds / 60 % 60:00}:{seconds % 60:00}";

        internal void UpdateTime(long seconds, bool paused, bool active)
        {
            time.Text = Format(seconds);
            caption.Text = !active ? "Sayaç hazır" : paused ? "Molada" : "Çalışılıyor";
            caption.ForeColor = paused ? Color.FromArgb(255,185,133) : Color.FromArgb(198,182,255);
        }
        internal void Unavailable() { time.Text = "—"; caption.Text = "Sayaç bekleniyor"; }
    }
}
