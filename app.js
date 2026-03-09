document.addEventListener('DOMContentLoaded', () => {
  // Navigation
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.page-section');
  const pageTitle = document.getElementById('page-title');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      // Update active nav
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');

      // Update active section
      const targetId = item.getAttribute('data-target');
      sections.forEach(section => {
        if (section.id === targetId) {
          section.classList.add('active');
        } else {
          section.classList.remove('active');
        }
      });

      // Update title
      pageTitle.textContent = targetId === 'dashboard' ? 'ダッシュボード' : '設定';
    });
  });

  // SKU Data (User provided 20 SKUs)
  const skuDataList = [
    { name: "Generate content cached input token count gemini 3.1 flash lite preview text", id: "33AF-C20B-C0DB" },
    { name: "Generate content input token count Gemini 2.5 Pro short input text", id: "2D1C-F790-3C09" },
    { name: "Generate content input token count gemini 3.1 flash lite preview text", id: "54F8-C433-9340" },
    { name: "Generate content output token count Gemini 2.5 Pro short output text", id: "0F51-429B-C2DC" },
    { name: "Generate content output token count gemini 3.1 flash lite preview text", id: "5882-9C22-CC57" },
    { name: "Generate_content cached text storage token hours for gemini 3 pro", id: "E181-DFF8-56CF" },
    { name: "Generate_content image input token count for gemini 3 pro long", id: "AAA2-3A1B-2A3E" },
    { name: "Generate_content image input token count for gemini 3 pro short", id: "621F-B428-5221" },
    { name: "Generate_content text cached input token count for gemini 3 pro long", id: "7429-5179-B41C" },
    { name: "Generate_content text cached input token count for gemini 3 pro short", id: "4D6D-3A29-44D7" },
    { name: "Generate_content text input token count for gemini 3 pro long", id: "39DE-E38D-5830" },
    { name: "Generate_content text input token count for gemini 3 pro short", id: "FB70-0CFB-9533" },
    { name: "Generate_content text output token count for gemini 3 pro long", id: "1122-2EB0-607B" },
    { name: "Generate_content text output token count for gemini 3 pro short", id: "530B-F4DF-9814" },
    { name: "Generate_content_cached_input_token_count_gemini_3_pro_short_image", id: "AEF7-CFC8-1D9E" },
    { name: "GenerateContent audio output token count for Gemini 2.0 Flash TTS", id: "6D92-ABB7-8F5A" },
    { name: "GenerateContent audio output token count for Gemini 2.5 Pro TTS", id: "3595-202B-833A" },
    { name: "GenerateContent text input token count for Gemini 2.0 Flash TTS", id: "F4E4-40E9-745E" },
    { name: "GenerateContent text input token count for Gemini 2.5 Pro TTS", id: "FD50-4B4A-8DF9" },
    { name: "Log Storage cost", id: "143F-A1B0-E0BE" }
  ];

  // SKU Modal Logic
  function showSkuModal(dateLabel, totalValue) {
    const modal = document.getElementById('skuModal');
    const title = document.getElementById('skuModalTitle');
    const total = document.getElementById('skuModalTotal');
    const list = document.getElementById('skuList');

    title.textContent = `${dateLabel} の内訳`;
    total.textContent = `合計: ¥${totalValue.toLocaleString()}`;

    list.innerHTML = '';

    // 本物データがある場合はそちらを優先して表示
    if (typeof realSkuDataByDate !== 'undefined' && realSkuDataByDate[dateLabel]) {
      const dayData = realSkuDataByDate[dateLabel];
      if (dayData && dayData.skus && dayData.skus.length > 0) {
        // コスト順に並び替えて一覧表示
        const skus = [...dayData.skus].sort((a, b) => b.cost - a.cost);
        skus.forEach(sku => {
          const li = document.createElement('li');
          li.className = 'sku-item';
          li.innerHTML = `
            <div class="sku-name-container">
              <div class="sku-name">${sku.name}</div>
              <div class="sku-id">${sku.id}</div>
            </div>
            <div class="sku-cost">¥${Math.round(sku.cost).toLocaleString()}</div>
          `;
          list.appendChild(li);
        });
        modal.classList.add('active');
        return;
      }
    }

    // 本物データがない場合（ダミーグラフ表示中など）はダミー金額を割り振る
    let amounts = skuDataList.map(() => Math.random());
    // 一部のSKUはコスト0になりやすくする
    amounts = amounts.map(a => a > 0.5 ? a : 0);
    const sumAmounts = amounts.reduce((a, b) => a + b, 0);

    const parsedSkus = skuDataList.map((sku, i) => {
      let cost = sumAmounts > 0 ? Math.floor((amounts[i] / sumAmounts) * totalValue) : 0;
      return { ...sku, cost };
    }).sort((a, b) => b.cost - a.cost);

    const currentSum = parsedSkus.reduce((a, b) => a + b.cost, 0);
    if (parsedSkus.length > 0 && totalValue - currentSum > 0) {
      parsedSkus[0].cost += (totalValue - currentSum);
    }

    parsedSkus.forEach(sku => {
      if (sku.cost <= 0) return;

      const li = document.createElement('li');
      li.className = 'sku-item';
      li.innerHTML = `
        <div class="sku-name-container">
          <div class="sku-name">${sku.name}</div>
          <div class="sku-id">${sku.id}</div>
        </div>
        <div class="sku-cost">¥${sku.cost.toLocaleString()}</div>
      `;
      list.appendChild(li);
    });

    modal.classList.add('active');
  }

  // Close modal
  document.getElementById('closeSkuModal').addEventListener('click', () => {
    document.getElementById('skuModal').classList.remove('active');
  });
  document.getElementById('skuModal').addEventListener('click', (e) => {
    if (e.target.id === 'skuModal') {
      e.target.classList.remove('active');
    }
  });

  // Chart Rendering
  const ctx = document.getElementById('dailyCostChart').getContext('2d');

  // Gradient for chart
  const gradient = ctx.createLinearGradient(0, 0, 0, 250);
  gradient.addColorStop(0, 'rgba(59, 130, 246, 0.8)'); // Primary blue
  gradient.addColorStop(1, 'rgba(59, 130, 246, 0.1)');

  const chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['3/1', '3/2', '3/3', '3/4', '3/5', '3/6', '3/7'],
      datasets: [{
        label: '日別コスト(円)',
        data: [1800, 2100, 1950, 2400, 1600, 1200, 1400],
        backgroundColor: gradient,
        borderRadius: 4,
        borderSkipped: false,
        barPercentage: 0.6,
        hoverBackgroundColor: 'rgba(59, 130, 246, 1)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      onClick: (e, elements) => {
        // グラフの棒がクリックされた場合の処理
        if (elements.length > 0) {
          const index = elements[0].index;
          const label = chart.data.labels[index];
          const value = chart.data.datasets[0].data[index];
          showSkuModal(label, value);
        }
      },
      onHover: (event, chartElement) => {
        // マウスオーバー時にカーソルをポインターにする
        event.native.target.style.cursor = chartElement[0] ? 'pointer' : 'default';
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          titleColor: '#f8fafc',
          bodyColor: '#f8fafc',
          padding: 10,
          cornerRadius: 8,
          displayColors: false,
          callbacks: {
            // ツールチップに「タップで内訳表示」を追加
            afterLabel: function (context) {
              return 'タップして内訳を表示';
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(255, 255, 255, 0.05)',
            drawBorder: false
          },
          ticks: {
            color: '#94a3b8',
            font: { size: 10 }
          }
        },
        x: {
          grid: {
            display: false,
            drawBorder: false
          },
          ticks: {
            color: '#94a3b8',
            font: { size: 10 }
          }
        }
      }
    }
  });

  // View Mode State & Logic
  let currentViewMode = 'weekly'; // 'weekly' or 'daily'
  let currentDailyIndex = 0;
  let globalLabels = ['3/1', '3/2', '3/3', '3/4', '3/5', '3/6', '3/7'];
  let globalDailyCosts = [1800, 2100, 1950, 2400, 1600, 1200, 1400];

  const toggleViewModeBtn = document.getElementById('toggleViewModeBtn');
  const viewModeIcon = document.getElementById('viewModeIcon');
  const viewModeText = document.getElementById('viewModeText');
  const prevDayBtn = document.getElementById('prevDayBtn');
  const nextDayBtn = document.getElementById('nextDayBtn');

  function updateChartDisplay() {
    if (currentViewMode === 'weekly') {
      chart.data.labels = globalLabels;
      chart.data.datasets[0].data = globalDailyCosts;
      if (prevDayBtn) prevDayBtn.style.display = 'none';
      if (nextDayBtn) nextDayBtn.style.display = 'none';
      if (viewModeIcon) viewModeIcon.textContent = 'calendar_view_day';
      if (viewModeText) viewModeText.textContent = '1日表示';
    } else {
      if (globalLabels.length > 0) {
        chart.data.labels = [globalLabels[currentDailyIndex]];
        chart.data.datasets[0].data = [globalDailyCosts[currentDailyIndex]];
      } else {
        chart.data.labels = [];
        chart.data.datasets[0].data = [];
      }
      if (prevDayBtn) prevDayBtn.style.display = currentDailyIndex > 0 ? 'flex' : 'none';
      if (nextDayBtn) nextDayBtn.style.display = currentDailyIndex < globalLabels.length - 1 ? 'flex' : 'none';
      if (viewModeIcon) viewModeIcon.textContent = 'date_range';
      if (viewModeText) viewModeText.textContent = '1週間表示';
    }
    chart.update();
  }

  if (toggleViewModeBtn) {
    toggleViewModeBtn.addEventListener('click', () => {
      if (currentViewMode === 'weekly') {
        currentViewMode = 'daily';
        currentDailyIndex = Math.max(0, globalLabels.length - 1);
      } else {
        currentViewMode = 'weekly';
      }
      updateChartDisplay();
    });
  }

  if (prevDayBtn) {
    prevDayBtn.addEventListener('click', () => {
      if (currentDailyIndex > 0) {
        currentDailyIndex--;
        updateChartDisplay();
      }
    });
  }

  if (nextDayBtn) {
    nextDayBtn.addEventListener('click', () => {
      if (currentDailyIndex < globalLabels.length - 1) {
        currentDailyIndex++;
        updateChartDisplay();
      }
    });
  }

  // Settings Logic
  const clientIdInput = document.getElementById('clientId');
  const projectIdInput = document.getElementById('projectId');
  const datasetIdInput = document.getElementById('datasetId');
  const saveBtn = document.getElementById('saveSettingsBtn');
  const authBtn = document.getElementById('authBtn');
  const authStatusText = document.getElementById('authStatusText');

  // Load saved settings
  const savedClientId = localStorage.getItem('gcp_client_id');
  const savedProjectId = localStorage.getItem('gcp_project_id');
  const savedDatasetId = localStorage.getItem('gcp_dataset_id');

  if (savedClientId) clientIdInput.value = savedClientId;
  if (savedProjectId) projectIdInput.value = savedProjectId;
  if (savedDatasetId) datasetIdInput.value = savedDatasetId;

  // Initialize Auth button state
  function updateAuthButtonState() {
    if (clientIdInput.value.trim() && projectIdInput.value.trim() && datasetIdInput.value.trim()) {
      authBtn.disabled = false;
      authBtn.classList.remove('secondary-btn');
      authBtn.classList.add('primary-btn');
    } else {
      authBtn.disabled = true;
      authBtn.classList.add('secondary-btn');
      authBtn.classList.remove('primary-btn');
    }
  }

  // Save settings
  saveBtn.addEventListener('click', () => {
    const clientId = clientIdInput.value.trim();
    const projectId = projectIdInput.value.trim();
    const datasetId = datasetIdInput.value.trim();

    localStorage.setItem('gcp_client_id', clientId);
    localStorage.setItem('gcp_project_id', projectId);
    localStorage.setItem('gcp_dataset_id', datasetId);

    updateAuthButtonState();

    // Simple visual feedback
    const originalText = saveBtn.textContent;
    saveBtn.textContent = '保存しました！';
    saveBtn.style.backgroundColor = '#10b981'; // Success color

    setTimeout(() => {
      saveBtn.textContent = originalText;
      saveBtn.style.backgroundColor = ''; // Revert to original
    }, 2000);
  });

  updateAuthButtonState();

  // --- Google OAuth & BigQuery Logic --- //
  let accessToken = null;

  // Initialize Google Token Client
  function initGoogleAuth() {
    const clientId = localStorage.getItem('gcp_client_id');
    if (!clientId) return null;

    return google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      // Request read-only access to BigQuery
      scope: 'https://www.googleapis.com/auth/bigquery.readonly',
      callback: (tokenResponse) => {
        if (tokenResponse && tokenResponse.access_token) {
          accessToken = tokenResponse.access_token;
          authStatusText.textContent = '認証成功！データを取得しています...';
          authStatusText.style.color = 'var(--success)';
          fetchBigQueryData();
        } else {
          authStatusText.textContent = '認証に失敗しました。';
          authStatusText.style.color = 'var(--danger)';
        }
      },
    });
  }

  authBtn.addEventListener('click', () => {
    const tokenClient = initGoogleAuth();
    if (tokenClient) {
      authStatusText.textContent = 'Google認証ポップアップを開いています...';
      authStatusText.style.color = 'var(--text-color)';
      tokenClient.requestAccessToken();
    } else {
      alert('先に設定画面でクライアントID等を保存してください。');
    }
  });

  // Fetch Data from BigQuery
  async function fetchBigQueryData() {
    const projectId = localStorage.getItem('gcp_project_id');
    const datasetId = localStorage.getItem('gcp_dataset_id');

    if (!projectId || !datasetId || !accessToken) return;

    try {
      // 1. まずデータセット内のテーブル一覧を取得し、最新のbilling_exportテーブルを見つける
      const tablesUrl = `https://bigquery.googleapis.com/bigquery/v2/projects/${projectId}/datasets/${datasetId}/tables`;
      const tablesRes = await fetch(tablesUrl, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });

      if (!tablesRes.ok) throw new Error('テーブル一覧の取得に失敗しました。プロジェクトID等を確認してください。');

      const tablesData = await tablesRes.json();
      const billingTable = tablesData.tables?.find(t => t.tableReference.tableId.startsWith('gcp_billing_export_v1_'));

      if (!billingTable) {
        throw new Error('課金エクスポートテーブル (gcp_billing_export_v1_...) が見つかりません。エクスポート設定後、データが作成されるまで数時間かかる場合があります。');
      }

      const fullTableName = `${projectId}.${datasetId}.${billingTable.tableReference.tableId}`;

      // 2. 直近7日間の日別総コストとSKU内訳を取得するクエリ
      // NOTE: Google Cloudの請求システムはデフォルトで太平洋時間（America/Los_Angeles）を基準にしているため、それに合わせる
      const query = `
        SELECT
          FORMAT_TIMESTAMP('%m/%d', usage_start_time, 'America/Los_Angeles') as usage_date,
          sku.description as sku_name,
          sku.id as sku_id,
          SUM(cost) as total_cost
        FROM
          \`${fullTableName}\`
        WHERE
          usage_start_time >= TIMESTAMP(DATE_SUB(CURRENT_DATE('America/Los_Angeles'), INTERVAL 7 DAY))
        GROUP BY
          1, 2, 3
        ORDER BY
          1 ASC, total_cost DESC
      `;

      const queryUrl = `https://bigquery.googleapis.com/bigquery/v2/projects/${projectId}/queries`;
      const queryRes = await fetch(queryUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query: query,
          useLegacySql: false
        })
      });

      if (!queryRes.ok) throw new Error('クエリの実行に失敗しました。権限やSQLを確認してください。');

      const queryResult = await queryRes.json();
      const hasData = processBigQueryResult(queryResult);

      if (hasData) {
        authStatusText.textContent = 'データ取得完了！ダッシュボードをご確認ください。';
        authStatusText.style.color = 'var(--success)';
      }

    } catch (error) {
      console.error('BigQuery Error:', error);
      authStatusText.textContent = `エラー: ${error.message}`;
      authStatusText.style.color = 'var(--danger)';
    }
  }

  // Process BigQuery rows into Chart.js and Modal format
  let realSkuDataByDate = {}; // Store detailed SKU data per date

  function processBigQueryResult(queryResult) {
    if (!queryResult.rows || queryResult.rows.length === 0) {
      authStatusText.textContent = 'データが0件です。まだBigQueryに初回データがエクスポートされていません（通常数時間〜半日かかります）。しばらくお待ちください。';
      authStatusText.style.color = 'var(--text-color)';
      return false;
    }

    const labels = [];
    const dailyCosts = [];
    realSkuDataByDate = {}; // Reset

    // Parse BigQuery rows format: { f: [{v: "03/01"}, {v: "SKU Name"}, {v: "ID"}, {v: "150.5"}] }
    queryResult.rows.forEach(row => {
      const date = row.f[0].v;
      const skuName = row.f[1].v;
      const skuId = row.f[2].v;
      const cost = parseFloat(row.f[3].v);

      if (cost <= 0) return; // Ignore zero or negative costs (credits etc for now)

      // Initialize date entry
      if (!realSkuDataByDate[date]) {
        realSkuDataByDate[date] = {
          total: 0,
          skus: []
        };
        if (!labels.includes(date)) labels.push(date);
      }

      realSkuDataByDate[date].total += cost;
      realSkuDataByDate[date].skus.push({
        name: skuName,
        id: skuId,
        cost: cost
      });
    });

    // Sort dates
    labels.sort();

    // Fill dailyCosts array
    labels.forEach(date => {
      dailyCosts.push(Math.round(realSkuDataByDate[date].total));
    });

    // Update Chart Global Data
    globalLabels = labels;
    globalDailyCosts = dailyCosts;

    // 現在のモードに合わせて再描画（一日の場合は最新日を指すように更新）
    if (currentViewMode === 'daily') {
      currentDailyIndex = Math.max(0, globalLabels.length - 1);
    }
    updateChartDisplay();

    // Update Dashboard Total Cost Text (Latest day or sum of month)
    const latestDate = labels[labels.length - 1];
    if (latestDate) {
      document.querySelector('.summary-cards .cost-value').textContent =
        `¥${Math.round(realSkuDataByDate[latestDate].total).toLocaleString()}`;
      document.querySelector('.summary-cards h3').textContent = `直近 (${latestDate}) のコスト`;
    }

    // 以前の予測コスト非表示処理は削除（UIが変わったため）

    // Update Service List (Aggregate overall)
    updateServiceListSummary();

    return true;
  }

  function updateServiceListSummary() {
    // 期間内のSKUを集計して上位を表示
    const totalSkuAgg = {};
    let grandTotal = 0;

    Object.values(realSkuDataByDate).forEach(dateObj => {
      dateObj.skus.forEach(sku => {
        if (!totalSkuAgg[sku.name]) totalSkuAgg[sku.name] = 0;
        totalSkuAgg[sku.name] += sku.cost;
        grandTotal += sku.cost;
      });
    });

    // Sort by cost descending
    const sortedSkus = Object.keys(totalSkuAgg)
      .map(name => ({ name, cost: totalSkuAgg[name] }))
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 5); // Top 5

    const listContainer = document.querySelector('.service-list');
    listContainer.innerHTML = '';

    sortedSkus.forEach(sku => {
      const percentage = grandTotal > 0 ? (sku.cost / grandTotal) * 100 : 0;

      const li = document.createElement('li');
      li.innerHTML = `
        <div class="service-info">
          <span class="service-name">${sku.name}</span>
          <span class="service-cost">¥${Math.round(sku.cost).toLocaleString()}</span>
        </div>
        <div class="progress-bar"><div class="progress" style="width: ${percentage}%;"></div></div>
      `;
      listContainer.appendChild(li);
    });

    document.querySelector('.list-container h3').textContent = '期間内の主要なコスト項目';
  }

  // オーバーライド処理は削除（ローカル関数に統合済み）
});
