using System;
using System.IO;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Velopack;
using Velopack.Logging;
using Velopack.Sources;

namespace Studora
{
    // The source is fixed in the installed program. Web content cannot supply
    // a package, release URL or an install/restart command.
    internal sealed class StudoraFeed : IUpdateSource
    {
        const string Repo = "https://github.com/berattetik512-hash/studora-site/releases/";
        const string Id = "Studora.Windows";
        readonly IUpdateSource index = new SimpleWebSource(Repo + "latest/download/", timeout: 0.5);
#if UPDATE_FIXTURE
        static IUpdateSource Fixture => new SimpleFileSource(new DirectoryInfo(
            Path.Combine(Environment.GetEnvironmentVariable("RUNNER_TEMP"), "StudoraTestFeed")));
        internal StudoraFeed() { index = Fixture; }
#endif
        public async Task<VelopackAssetFeed> GetReleaseFeed(IVelopackLogger logger, string appId, string channel,
            Guid? stagingId = null, VelopackAsset latestLocalRelease = null)
        {
            if (appId != Id || channel != "win") throw new InvalidDataException();
            var feed = await index.GetReleaseFeed(logger, appId, channel, stagingId, latestLocalRelease).ConfigureAwait(false);
            if (feed?.Assets == null || feed.Assets.Length < 1 || feed.Assets.Length > 2 ||
                feed.Assets.Count(x => x.Type == VelopackAssetType.Full) != 1)
                throw new InvalidDataException("Geçersiz Windows sürüm listesi.");
            foreach (var asset in feed.Assets)
            {
                Validate(asset);
                if (asset.Version != feed.Assets[0].Version) throw new InvalidDataException();
            }
            return feed;
        }

        internal static void Validate(VelopackAsset asset)
        {
            var version = asset?.Version?.ToString() ?? "";
            if (!Regex.IsMatch(version, @"\A[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}\z") ||
                asset.PackageId != Id || asset.Size < 1 || asset.Size > 512L * 1024 * 1024 ||
                !Regex.IsMatch(asset.SHA256 ?? "", @"\A[0-9a-fA-F]{64}\z") ||
                (asset.Type != VelopackAssetType.Full && asset.Type != VelopackAssetType.Delta) ||
                asset.FileName != Id + "-" + version + (asset.Type == VelopackAssetType.Full ? "-full.nupkg" : "-delta.nupkg"))
                throw new InvalidDataException("Windows paket bilgileri doğrulanamadı.");
        }

        public Task DownloadReleaseEntry(IVelopackLogger logger, VelopackAsset asset, string file,
            Action<int> progress, CancellationToken token)
        {
            Validate(asset);
#if UPDATE_FIXTURE
            IUpdateSource source = Fixture;
#else
            // Pin the download to the selected tag even if latest changes during a download.
            IUpdateSource source = new SimpleWebSource(Repo + "download/windows-v" + asset.Version + "/");
#endif
            return source.DownloadReleaseEntry(logger, asset, file, progress, token);
        }
    }

    internal sealed partial class MainWindow
    {
        readonly System.Windows.Forms.Timer updateTimer = new System.Windows.Forms.Timer();
        readonly CancellationTokenSource stopUpdates = new CancellationTokenSource();
        ToolStripMenuItem updateInfo, checkUpdates;
        bool checkingUpdates;
        int retries;

        void SetUpUpdates()
        {
            updateInfo = new ToolStripMenuItem("Studora " + Application.ProductVersion.Split('+')[0]) { Enabled = false };
            checkUpdates = new ToolStripMenuItem("Güncellemeleri denetle");
            checkUpdates.Click += async (s,e) => await CheckForUpdate(true);
            menu.Items.Add(updateInfo);
            menu.Items.Add(checkUpdates);
            menu.Items.Add(new ToolStripSeparator());
            updateTimer.Tick += async (s,e) => await CheckForUpdate(false);
            // Don't hold up startup or require connectivity to use the offline timer.
            if (!test) ScheduleCheck(TimeSpan.FromSeconds(8));
        }

        void ScheduleCheck(TimeSpan delay)
        {
            updateTimer.Stop();
            updateTimer.Interval = (int)delay.TotalMilliseconds;
            updateTimer.Start();
        }

        async Task CheckForUpdate(bool manual)
        {
            if (checkingUpdates || test || stopUpdates.IsCancellationRequested) return;
            updateTimer.Stop();
            checkingUpdates = true;
            checkUpdates.Enabled = false;
            updateInfo.Text = "Güncelleme aranıyor…";
            string label;
            bool failure = false, pending = false;
            var cancel = stopUpdates.Token;
            try
            {
                var progress = new Progress<int>(n => {
                    if (!cancel.IsCancellationRequested && checkingUpdates)
                        updateInfo.Text = "Güncelleme indiriliyor · %" + Math.Max(0, Math.Min(100, n));
                });
                var result = await Task.Run(async () => {
                    var manager = new UpdateManager(new StudoraFeed());
                    if (!manager.IsInstalled) throw new InvalidOperationException();
                    var waiting = manager.UpdatePendingRestart;
                    var available = await manager.CheckForUpdatesAsync().ConfigureAwait(false);
                    if (available != null && !available.IsDowngrade &&
                        available.TargetFullRelease.Version > manager.CurrentVersion &&
                        (waiting == null || available.TargetFullRelease.Version > waiting.Version))
                    {
                        cancel.ThrowIfCancellationRequested();
                        await manager.DownloadUpdatesAsync(available, ((IProgress<int>)progress).Report, cancel).ConfigureAwait(false);
                    }
                    return manager.UpdatePendingRestart?.Version?.ToString();
                }, cancel);
                pending = result != null;
                label = pending ? "v" + result + " hazır · Sonraki açılışta yüklenir" :
                    "Güncel · v" + Application.ProductVersion.Split('+')[0];
                retries = 0;
            }
            catch (Exception)
            {
                failure = true;
                retries = Math.Min(retries + 1, 4);
                label = "Güncelleme denetlenemedi · Tekrar denenecek";
            }
            if (cancel.IsCancellationRequested || IsDisposed) return;
            checkingUpdates = false;
            checkUpdates.Enabled = true;
            updateInfo.Text = label;
            if (pending) tray.Text = "Studora • Güncelleme sonraki açılışta yüklenecek";
            if (manual) tray.ShowBalloonTip(3500, "Studora", label, ToolTipIcon.Info);
            // Never reload, close a session or apply an update in the running instance.
            ScheduleCheck(TimeSpan.FromMinutes(failure ? Math.Min(30, 2 << (retries - 1)) : 30));
        }
    }
}
