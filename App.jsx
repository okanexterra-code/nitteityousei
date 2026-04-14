import { useMemo, useState } from 'react'

const initialProject = {
  id: 'MS-0001',
  projectName: 'サンプルマンション 現地調査',
  customerName: '山田 様',
  siteAddress: '大阪府大阪市北区〇〇1-2-3',
  surveyDetails: '消防設備更新工事に伴う現地調査',
  internalOwner: '寺倉',
  vendorName: 'サンプル設備株式会社',
  vendorContact: 'sample@example.com',
  vendorInputUrl: 'https://example.com/vendor/MS-0001',
  customerSelectUrl: 'https://example.com/customer/MS-0001',
  notes: '管理員様への事前声掛けが必要',
}

const timeOptions = Array.from({ length: 24 * 4 }, (_, index) => {
  const hour = String(Math.floor(index / 4)).padStart(2, '0')
  const minute = String((index % 4) * 15).padStart(2, '0')
  return `${hour}:${minute}`
})

const durationOptions = [
  { value: '15', label: '30分未満' },
  { value: '30', label: '30分' },
  { value: '60', label: '60分' },
  { value: '90', label: '90分' },
  { value: '120', label: '120分' },
  { value: '150', label: '150分' },
  { value: '180', label: '180分' },
  { value: '210', label: '210分' },
  { value: '240', label: '240分' },
  { value: '270', label: '270分' },
  { value: '300', label: '300分' },
  { value: '330', label: '330分' },
  { value: '360', label: '360分' },
]

const meetingOptions = [
  '管理員室前で合流',
  'エントランスで合流',
  '現地へ直接訪問',
  'インターホン呼び出し',
  '担当者へ電話',
  'その他',
]

const initialVendorRows = [
  {
    id: crypto.randomUUID(),
    datetime: '2026-04-20T10:00',
    duration: '60',
    staffCount: '2',
    personInCharge: '田中',
    note: '受信機周辺の確認を行います。',
    requestedMaterials: '既存図面、点検報告書',
  },
  {
    id: crypto.randomUUID(),
    datetime: '2026-04-22T14:00',
    duration: '90',
    staffCount: '2',
    personInCharge: '田中',
    note: '配線ルート確認を想定しています。',
    requestedMaterials: '消防図面、機器一覧',
  },
]

function formatDateTime(value) {
  if (!value) return '未設定'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function durationLabel(value) {
  return value === '15' ? '30分未満' : `${value}分`
}

function statusFromState(candidateRows, customerSelection) {
  if (customerSelection.selectedCandidateId) return '日程確定'
  if (candidateRows.length > 0) return 'お客様回答待ち'
  return '事業者回答待ち'
}

export default function App() {
  const [tab, setTab] = useState('admin')
  const [project, setProject] = useState(initialProject)
  const [vendorRows, setVendorRows] = useState(initialVendorRows)
  const [vendorDraft, setVendorDraft] = useState({
    date: '',
    time: '09:00',
    duration: '60',
    staffCount: '1',
    personInCharge: '',
    note: '',
    requestedMaterials: '',
  })
  const [customerSelection, setCustomerSelection] = useState({
    selectedCandidateId: '',
    meetingMethod: '',
    meetingMethodDetail: '',
    note: '',
  })

  const currentStatus = useMemo(
    () => statusFromState(vendorRows, customerSelection),
    [vendorRows, customerSelection]
  )

  const selectedCandidate = useMemo(
    () => vendorRows.find((row) => row.id === customerSelection.selectedCandidateId),
    [vendorRows, customerSelection.selectedCandidateId]
  )

  const addVendorCandidate = () => {
    if (!vendorDraft.date || !vendorDraft.time || !vendorDraft.personInCharge) return
    const combinedDatetime = `${vendorDraft.date}T${vendorDraft.time}`
    setVendorRows((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        datetime: combinedDatetime,
        duration: vendorDraft.duration,
        staffCount: vendorDraft.staffCount,
        personInCharge: vendorDraft.personInCharge,
        note: vendorDraft.note,
        requestedMaterials: vendorDraft.requestedMaterials,
      },
    ])
    setVendorDraft({
      date: '',
      time: '09:00',
      duration: '60',
      staffCount: '1',
      personInCharge: '',
      note: '',
      requestedMaterials: '',
    })
  }

  const removeVendorCandidate = (id) => {
    setVendorRows((prev) => prev.filter((row) => row.id !== id))
    if (customerSelection.selectedCandidateId === id) {
      setCustomerSelection((prev) => ({ ...prev, selectedCandidateId: '' }))
    }
  }

  const notificationText = selectedCandidate
    ? `【事業者への確定連携】
案件名：${project.projectName}
お客様名：${project.customerName}
確定日時：${formatDateTime(selectedCandidate.datetime)}
所要時間：${durationLabel(selectedCandidate.duration)}
合流方法：${customerSelection.meetingMethod}${customerSelection.meetingMethodDetail ? `（${customerSelection.meetingMethodDetail}）` : ''}
お客様備考：${customerSelection.note || 'なし'}`
    : 'お客様が候補日を選択すると、ここに事業者向けの確定連携内容が表示されます。'

  return (
    <div className="page">
      <div className="container">
        <div className="hero">
          <div>
            <h1>日程調整ツール 試作版</h1>
            <p>候補日登録 → お客様選択 → 確定連携までを確認できるサンプルです。</p>
          </div>
          <div className="status-badge">現在のステータス：{currentStatus}</div>
        </div>

        <div className="summary-grid">
          <div className="card"><div className="muted">案件ID</div><div className="strong">{project.id}</div></div>
          <div className="card"><div className="muted">候補日数</div><div className="strong">{vendorRows.length}件</div></div>
          <div className="card"><div className="muted">事業者</div><div className="strong">{project.vendorName}</div></div>
          <div className="card"><div className="muted">選択状況</div><div className="strong">{selectedCandidate ? '確定済み' : '未確定'}</div></div>
        </div>

        <div className="tabs">
          <button className={tab === 'admin' ? 'tab active' : 'tab'} onClick={() => setTab('admin')}>管理画面</button>
          <button className={tab === 'vendor' ? 'tab active' : 'tab'} onClick={() => setTab('vendor')}>事業者入力画面</button>
          <button className={tab === 'customer' ? 'tab active' : 'tab'} onClick={() => setTab('customer')}>お客様選択画面</button>
        </div>

        {tab === 'admin' && (
          <div className="grid two">
            <div className="panel">
              <h2>案件情報</h2>
              <div className="form-grid">
                <Field label="案件ID" value={project.id} onChange={(v) => setProject({ ...project, id: v })} />
                <Field label="案件名" value={project.projectName} onChange={(v) => setProject({ ...project, projectName: v })} />
                <Field label="お客様名" value={project.customerName} onChange={(v) => setProject({ ...project, customerName: v })} />
                <Field label="担当者名" value={project.internalOwner} onChange={(v) => setProject({ ...project, internalOwner: v })} />
                <Field wide label="現地住所" value={project.siteAddress} onChange={(v) => setProject({ ...project, siteAddress: v })} />
                <Field label="事業者名" value={project.vendorName} onChange={(v) => setProject({ ...project, vendorName: v })} />
                <Field label="事業者連絡先" value={project.vendorContact} onChange={(v) => setProject({ ...project, vendorContact: v })} />
                <Field wide label="事業者入力URL" value={project.vendorInputUrl} onChange={(v) => setProject({ ...project, vendorInputUrl: v })} />
                <Field wide label="お客様選択URL" value={project.customerSelectUrl} onChange={(v) => setProject({ ...project, customerSelectUrl: v })} />
                <TextField wide label="調査内容" value={project.surveyDetails} onChange={(v) => setProject({ ...project, surveyDetails: v })} />
                <TextField wide label="備考" value={project.notes} onChange={(v) => setProject({ ...project, notes: v })} />
              </div>
            </div>

            <div className="stack">
              <div className="panel">
                <h2>URL共有イメージ</h2>
                <div className="mini-box">
                  <div className="strong">事業者へ送るURL</div>
                  <div className="muted">{project.vendorInputUrl}</div>
                </div>
                <div className="mini-box">
                  <div className="strong">お客様へ送るURL</div>
                  <div className="muted">{project.customerSelectUrl}</div>
                </div>
              </div>

              <div className="panel">
                <h2>進捗確認</h2>
                <div className="mini-box">
                  <div className="strong">現在のステータス</div>
                  <div>{currentStatus}</div>
                </div>
                <div className="mini-box">
                  <div className="strong">お客様選択内容</div>
                  {selectedCandidate ? (
                    <div className="muted">
                      <div>確定日時：{formatDateTime(selectedCandidate.datetime)}</div>
                      <div>合流方法：{customerSelection.meetingMethod}</div>
                      <div>備考：{customerSelection.note || 'なし'}</div>
                    </div>
                  ) : (
                    <div className="muted">まだお客様は日時を選択していません。</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'vendor' && (
          <div className="grid two">
            <div className="panel">
              <h2>候補日入力</h2>
              <div className="form-grid">
                <Field label="候補日" type="date" value={vendorDraft.date} onChange={(v) => setVendorDraft({ ...vendorDraft, date: v })} />
                <SelectField label="候補時間" value={vendorDraft.time} options={timeOptions.map(v => ({ value: v, label: v }))} onChange={(v) => setVendorDraft({ ...vendorDraft, time: v })} />
                <SelectField label="所要時間" value={vendorDraft.duration} options={durationOptions} onChange={(v) => setVendorDraft({ ...vendorDraft, duration: v })} />
                <Field label="対応人数" value={vendorDraft.staffCount} onChange={(v) => setVendorDraft({ ...vendorDraft, staffCount: v })} />
                <Field label="担当者名" value={vendorDraft.personInCharge} onChange={(v) => setVendorDraft({ ...vendorDraft, personInCharge: v })} />
                <TextField wide label="備考" value={vendorDraft.note} onChange={(v) => setVendorDraft({ ...vendorDraft, note: v })} />
                <TextField wide label="当日確認したい資料" value={vendorDraft.requestedMaterials} onChange={(v) => setVendorDraft({ ...vendorDraft, requestedMaterials: v })} />
              </div>
              <button className="primary-btn" onClick={addVendorCandidate}>候補日を追加</button>
            </div>

            <div className="panel">
              <h2>登録済み候補日</h2>
              <div className="stack">
                {vendorRows.map((row) => (
                  <div className="mini-box" key={row.id}>
                    <div className="row-between">
                      <div>
                        <div className="strong">{formatDateTime(row.datetime)}</div>
                        <div className="muted">所要時間：{durationLabel(row.duration)} / 対応人数：{row.staffCount}名 / 担当者：{row.personInCharge}</div>
                      </div>
                      <button className="ghost-btn" onClick={() => removeVendorCandidate(row.id)}>削除</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'customer' && (
          <div className="grid two">
            <div className="panel">
              <h2>候補日選択</h2>
              <div className="mini-box">
                <div className="strong">{project.projectName}</div>
                <div className="muted">事業者名：{project.vendorName}</div>
                <div className="muted">お客様名：{project.customerName}</div>
                <div className="muted">住所：{project.siteAddress}</div>
              </div>

              <div className="stack">
                {vendorRows.map((row) => (
                  <label key={row.id} className="radio-card">
                    <input
                      type="radio"
                      name="candidate"
                      checked={customerSelection.selectedCandidateId === row.id}
                      onChange={() => setCustomerSelection({ ...customerSelection, selectedCandidateId: row.id })}
                    />
                    <div>
                      <div className="strong">{formatDateTime(row.datetime)}</div>
                      <div className="muted">所要時間：{durationLabel(row.duration)}</div>
                    </div>
                  </label>
                ))}
              </div>

              <SelectField label="合流方法" value={customerSelection.meetingMethod} options={meetingOptions.map(v => ({ value: v, label: v }))} onChange={(v) => setCustomerSelection({ ...customerSelection, meetingMethod: v })} />
              <Field label="合流方法詳細" value={customerSelection.meetingMethodDetail} onChange={(v) => setCustomerSelection({ ...customerSelection, meetingMethodDetail: v })} />
              <TextField label="備考" value={customerSelection.note} onChange={(v) => setCustomerSelection({ ...customerSelection, note: v })} />
            </div>

            <div className="panel">
              <h2>事業者への確定連携イメージ</h2>
              <pre className="pre-box">{notificationText}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', wide = false }) {
  return (
    <div className={wide ? 'field wide' : 'field'}>
      <label>{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function TextField({ label, value, onChange, wide = false }) {
  return (
    <div className={wide ? 'field wide' : 'field'}>
      <label>{label}</label>
      <textarea rows="3" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function SelectField({ label, value, options, onChange }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
