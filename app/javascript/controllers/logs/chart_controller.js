import { Controller } from "@hotwired/stimulus"

// Connects to data-controller="logs--chart"
export default class extends Controller {
  connect() {
    // ? 開発用 : 本番用 LIFF ID
    const testChannelDevLiffId = "2007859619-29wykPby";
    const namimiruChannelProdLiffId = "2007822090-JdbBVDrp";
    const liffId = this.isDevelopmentEnvironment ? testChannelDevLiffId : namimiruChannelProdLiffId;

    // ユーザーの記録のグラフ表示
    liff.init({
      liffId: liffId,
    })
      .then(() => {
        console.log("LIFF initialized");
        const csrfToken = document.querySelector("[name='csrf-token']").content;

        // グラフのためのデータの取得
        fetch("/logs/chart_data", {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': csrfToken
          },
          body: JSON.stringify({ log: { id_token: liff.getIDToken() } })
        })
          .then(response => {
            return response.json();
          })
          .then(data => {
            // ユーザー情報がまだ保存されていなければ役割選択画面へ遷移させて保存させる
            if (data.status === "error") {
              Turbo.visit('users/new');
            }

            // 記録のデータがなければ「記録がない」というメッセージを表示
            if (!data.moodSeries.length) {
              document.getElementById('noDataMessage').classList.remove("hidden");
              return
            } else {
              document.getElementById('checkLogs').classList.remove("hidden");
            }

            const chart = document.getElementById('myChart');
            this.dateSeries = data.dateSeries;
            this.moodSeries = data.moodSeries;
            // 初期状態では直近1ヶ月のグラフのデータを代入
            const defaultDateSeries = this.dateSeries.slice(-30);
            const defaultMoodSeries = this.moodSeries.slice(-30);

            // 最新の記録のみ点として表示するための配列
            const radiusArray = new Array(defaultDateSeries.length - 1).fill(0);
            radiusArray.push(5);

            // 初期状態のグラフを生成, 表示
            this.chart = new Chart(chart, {
              type: 'line',
              data: {
                labels: defaultDateSeries,
                datasets: [
                  {
                    label: '波の記録',
                    data: defaultMoodSeries,
                    pointRadius: radiusArray,
                    fill: true,
                    tension: 0.4
                  }
                ]
              },
              options: {
                scales: {
                  y: {
                    beginAtZero: true
                  }
                }
              }
            });
          }
          )
          .catch(error => {
          })
      })
      .catch((err) => {
        console.error("LIFF init failed", err);
      })
  }

  updateTimeRange(e) {
    const timeRange = e.target.value;

    let days;
    switch (timeRange) {
      case "1m":
        // 直近30日
        days = -30;
        break;
      case "6m":
        // 直近半年
        days = -180;
        break;
      case "1y":
        // 直近1年
        days = -365;
        break;
      case "all":
        break;
    }
    if (timeRange == "all") {
      // 全期間のデータに更新
      this.chart.data.labels = this.dateSeries;
      this.chart.data.datasets[0].data = this.moodSeries;
    } else if (["1m", "6m", "1y"].includes(timeRange)) {
      // 直近30日, 180日, 365日のいずれかのデータに更新
      this.chart.data.labels = this.dateSeries.slice(days);
      this.chart.data.datasets[0].data = this.moodSeries.slice(days);
    }

    // 最新の点が表示されるようにpointRadiusの配列を更新
    const radiusArray = new Array(this.chart.data.labels.length - 1).fill(0);
    radiusArray.push(5);
    this.chart.data.datasets[0].pointRadius = radiusArray;

    this.chart.update();
  }

  get isDevelopmentEnvironment() {
    return document.head.querySelector("meta[name=rails_env]").content === "development"
  }
}
