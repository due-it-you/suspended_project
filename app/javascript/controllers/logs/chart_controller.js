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
            const chart = document.getElementById('myChart');
            const dateSeries = data.dateSeries;
            const moodSeries = data.moodSeries;

            new Chart(chart, {
              type: 'line',
              data: {
                labels: dateSeries,
                datasets: [{
                  label: '波の記録',
                  data: moodSeries,
                  pointRadius: 0,
                  fill: false,
                  tension: 0.4
                }]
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

  get isDevelopmentEnvironment() {
    return document.head.querySelector("meta[name=rails_env]").content === "development"
  }
}
