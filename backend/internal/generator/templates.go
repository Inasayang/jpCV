package generator

var jisTemplate = `
<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<style>
	body { font-family: 'Inter', 'Noto Sans JP', 'Hiragino Sans', 'Meiryo', sans-serif; margin: 0; padding: 0; background: #fff; color: #475569; }
	.valign-top { vertical-align: top; }
	.no-padding { padding: 0; }
	.no-border { border: none; }
	.circle { display: inline-block; width: 28px; height: 28px; line-height: 28px; text-align: center; border: 1px solid #475569; border-radius: 50%; margin: 0 4px; }
	.no-circle { display: inline-block; width: 28px; height: 28px; line-height: 28px; text-align: center; border: 1px solid transparent; margin: 0 4px; }
	@page { size: A4; margin: 0; }
	.page { width: 210mm; height: 297mm; padding: 20mm; box-sizing: border-box; margin: 0 auto; overflow: hidden; page-break-after: always; }
	.page:last-child { page-break-after: auto; }
	.title { font-size: 24px; font-weight: bold; text-align: center; letter-spacing: 5px; margin-bottom: 20px; }
	table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
	th, td { border: 1px solid #cbd5e1; padding: 12px 8px; }
	.text-center { text-align: center; }
	.text-right { text-align: right; }
	.fw-bold { font-weight: bold; }
	.bg-light { background-color: #f1f5f9; }
	.photo-box { width: 40mm; height: 50mm; border: 1px solid #cbd5e1; text-align: center; display: flex; align-items: center; justify-content: center; overflow: hidden; margin-left: auto; background: #fff; }
	.photo-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
	.name-kana { font-size: 10px; margin-bottom: 4px; }
	.sub-text { font-size: 10px; color: #94a3b8; }
</style>
</head>
<body>
	<div class="page">
		<!-- Block 1: Basic Info -->
		<table class="resume-table" style="margin-bottom: 24px; width: 100%; border-collapse: collapse; table-layout: fixed;">
			<colgroup>
				<col style="width: 15%;" />
				<col style="width: 35%;" />
				<col style="width: 20%;" />
				<col style="width: 15%;" />
				<col style="width: 40mm;" />
			</colgroup>
			<tbody>
				<tr>
					<td style="padding: 12px 8px; border: 1px solid #cbd5e1; background: #f1f5f9; font-weight: bold; font-size: 16px; letter-spacing: 2px;">履歴書</td>
					<td colspan="3" style="padding: 12px 8px; border: 1px solid #cbd5e1; background: #f1f5f9; text-align: right; font-size: 12px;">{{.Date}} 現在</td>
					<td rowspan="4" style="padding: 0; border: 1px solid #cbd5e1; text-align: center; vertical-align: middle; background: #fff;">
						{{if .PhotoBase64}}
						<img src="{{.PhotoBase64 | safeURL}}" style="max-width: 100%; max-height: 100%; object-fit: contain;" alt="写真" />
						{{else}}
						<span style="color: #cbd5e1;"></span>
						{{end}}
					</td>
				</tr>
				<tr>
					<td colspan="4" style="border: 1px solid #cbd5e1; padding: 8px; border-bottom: 1px dashed #cbd5e1;">
						<div style="font-size: 10px; color: #94a3b8;">ふりがな &nbsp;&nbsp;&nbsp; <span style="color: #475569; font-size: 12px;">{{.NameFurigana}}</span></div>
					</td>
				</tr>
				<tr>
					<td colspan="4" style="border: 1px solid #cbd5e1; padding: 8px; border-top: none; height: 65px;">
						<span style="font-size: 10px; color: #94a3b8;">氏名</span>
						<div style="font-size: 24px; font-weight: normal; text-align: center; letter-spacing: 5px; margin-top: -5px; color: #1e293b;">{{.NameKanji}}</div>
					</td>
				</tr>
				<tr>
					<td colspan="2" style="border: 1px solid #cbd5e1; padding: 12px 8px; text-align: center;">
						<span style="font-size: 10px; color: #94a3b8; display: block; text-align: left; margin-top: -6px; margin-bottom: 4px;">生年月日 (満歳)</span>
						{{.BirthYear}}年 {{.BirthMonth}}月 {{.BirthDay}}日生 (満 {{.Age}}歳)
					</td>
					<td style="border: 1px solid #cbd5e1; padding: 12px 8px; text-align: center;">
						<span style="font-size: 10px; color: #94a3b8; display: block; text-align: center; margin-top: -6px; margin-bottom: 4px;">国籍</span>
						国籍: {{.Nationality}}
					</td>
					<td style="border: 1px solid #cbd5e1; padding: 12px 8px; text-align: center; white-space: nowrap;">
						<span style="font-size: 10px; color: #94a3b8; display: block; text-align: center; margin-top: -6px; margin-bottom: 4px;">性別</span>
						{{if eq .Gender "男"}}<span style="border: 1px solid transparent; padding: 2px;">男</span> &nbsp; 女{{else if eq .Gender "女"}}男 &nbsp; <span style="border: 1px solid transparent; padding: 2px;">女</span>{{else}}男 &nbsp; 女{{end}}
					</td>
				</tr>
				<tr>
					<td colspan="4" style="border: 1px solid #cbd5e1; padding: 8px; border-bottom: 1px dashed #cbd5e1;">
						<div style="font-size: 10px; color: #94a3b8;">ふりがな &nbsp;&nbsp;&nbsp; <span style="color: #475569; font-size: 12px;">{{.AddressFuri}}</span></div>
					</td>
					<td style="border: 1px solid #cbd5e1; padding: 8px; vertical-align: top; background: #fff;">
						<div style="font-size: 10px; color: #94a3b8;">電話番号</div>
						<div style="margin-top: 4px;">{{.Phone}}</div>
					</td>
				</tr>
				<tr>
					<td colspan="4" style="border: 1px solid #cbd5e1; padding: 8px; border-top: none; height: 65px;">
						<span style="font-size: 10px; color: #94a3b8; margin-right: 10px;">現住所</span> 〒{{.PostalCode}}<br/>
						<div style="text-align: center; margin-top: 10px; font-size: 14px;">{{.Address}}</div>
					</td>
					<td style="border: 1px solid #cbd5e1; padding: 8px; vertical-align: top;">
						<div style="font-size: 10px; color: #94a3b8;">メールアドレス</div>
						<div style="word-break: break-all; margin-top: 4px; font-size: 12px;">{{.Email}}</div>
					</td>
				</tr>
			</tbody>
		</table>

		<!-- Block 2: Education / Work -->
		<table class="resume-table" style="margin-bottom: 24px; width: 100%; border-collapse: collapse;">
			<thead>
				<tr>
					<th style="width: 15%; border: 1px solid #cbd5e1; padding: 10px 8px; background: #f1f5f9; text-align: center; font-weight: normal; color: #1e293b;">年</th>
					<th style="width: 10%; border: 1px solid #cbd5e1; padding: 10px 8px; background: #f1f5f9; text-align: center; font-weight: normal; color: #1e293b;">月</th>
					<th style="border: 1px solid #cbd5e1; padding: 10px 8px; background: #f1f5f9; text-align: center; font-weight: normal; color: #1e293b; letter-spacing: 2px;">学歴・職歴</th>
				</tr>
			</thead>
			<tbody>
				{{if eq (len .Histories) 0}}
				<tr>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px; height: 30px;"></td>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px;"></td>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px;"></td>
				</tr>
				{{else}}
				{{range .Histories}}
				<tr>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px; text-align: center;">{{if .Year}}{{.Year}}{{end}}</td>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px; text-align: center;">{{if .Month}}{{.Month}}{{end}}</td>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px; text-align: {{if eq .Text "現在に至る"}}right{{else if and (eq .Year "") (eq .Month "")}}center{{else}}left{{end}}; padding-left: {{if and (eq .Year "") (eq .Month "")}}8px{{else}}20px{{end}}; padding-right: {{if eq .Text "現在に至る"}}40px{{else}}8px{{end}}; white-space: pre-wrap;">{{.Text}}</td>
				</tr>
				{{end}}
				{{end}}
			</tbody>
		</table>
	</div>

	<!-- PAGE 2 -->
	<div class="page">
		<!-- Block 3: Licenses -->
		<table class="resume-table" style="margin-bottom: 24px; width: 100%; border-collapse: collapse;">
			<thead>
				<tr>
					<th style="width: 15%; border: 1px solid #cbd5e1; padding: 10px 8px; background: #f1f5f9; text-align: center; font-weight: normal; color: #1e293b;">年</th>
					<th style="width: 10%; border: 1px solid #cbd5e1; padding: 10px 8px; background: #f1f5f9; text-align: center; font-weight: normal; color: #1e293b;">月</th>
					<th style="border: 1px solid #cbd5e1; padding: 10px 8px; background: #f1f5f9; text-align: center; font-weight: normal; color: #1e293b; letter-spacing: 2px;">免許・資格</th>
				</tr>
			</thead>
			<tbody>
				{{if eq (len .Licenses) 0}}
				<tr>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px; height: 30px;"></td>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px;"></td>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px;"></td>
				</tr>
				{{else}}
				{{range .Licenses}}
				<tr>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px; text-align: center;">{{if .Year}}{{.Year}}{{end}}</td>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px; text-align: center;">{{if .Month}}{{.Month}}{{end}}</td>
					<td style="border: 1px solid #cbd5e1; padding: 10px 8px; text-align: left; padding-left: 20px; white-space: pre-wrap;">{{.Text}}</td>
				</tr>
				{{end}}
				{{end}}
			</tbody>
		</table>

		<!-- Block 4: Motivation & Conditions -->
		<table class="resume-table" style="margin-bottom: 24px; width: 100%; border-collapse: collapse; table-layout: fixed;">
			<tbody>
				<tr>
					<td rowspan="3" style="border: 1px solid #cbd5e1; padding: 0; vertical-align: top; width: 65%;">
						<div style="background: #f1f5f9; padding: 12px; color: #1e293b; font-size: 13px;">志望の動機、特技</div>
						<div style="padding: 12px; min-height: 180px; white-space: pre-wrap; line-height: 1.6;">{{.Motivation}}</div>
					</td>
					<td colspan="2" style="border: 1px solid #cbd5e1; border-left: none; padding: 12px; vertical-align: top; height: 1px;">
						<span style="font-size: 11px; color: #94a3b8;">通勤時間</span><br/>
						<div style="margin-top: 8px;">{{.CommuteTime}}</div>
					</td>
				</tr>
				<tr>
					<td colspan="2" style="border: 1px solid #cbd5e1; border-left: none; border-top: none; padding: 12px; vertical-align: top; height: 1px;">
						<span style="font-size: 11px; color: #94a3b8;">扶養家族（配偶者を除く）</span><br/>
						<div style="margin-top: 8px;">{{.Dependents}} 人</div>
					</td>
				</tr>
				<tr>
					<td style="border: 1px solid #cbd5e1; border-left: none; border-top: none; padding: 12px; width: 17.5%; vertical-align: top; text-align: center;">
						<span style="font-size: 11px; color: #94a3b8; display: block; text-align: left; margin-bottom: 12px;">配偶者</span>
						<span class="{{if .Spouse}}no-circle{{else}}no-circle{{end}}">有</span>
						&nbsp;&nbsp;
						<span class="{{if not .Spouse}}no-circle{{else}}no-circle{{end}}">無</span>
					</td>
					<td style="border: 1px solid #cbd5e1; border-left: none; border-top: none; padding: 12px; width: 17.5%; vertical-align: top; text-align: center;">
						<span style="font-size: 11px; color: #94a3b8; display: block; text-align: left; margin-bottom: 12px;">配偶者の扶養義務</span>
						<span class="{{if .SpouseSupport}}no-circle{{else}}no-circle{{end}}">有</span>
						&nbsp;&nbsp;
						<span class="{{if not .SpouseSupport}}no-circle{{else}}no-circle{{end}}">無</span>
					</td>
				</tr>
			</tbody>
		</table>

		<!-- Block 5: Requests -->
		<table class="resume-table" style="width: 100%; border-collapse: collapse;">
			<tbody>
				<tr>
					<td style="background: #f1f5f9; padding: 10px 12px; border: 1px solid #cbd5e1; color: #1e293b;">本人希望記入欄</td>
				</tr>
				<tr>
					<td style="border: 1px solid #cbd5e1; padding: 12px; min-height: 80px; white-space: pre-wrap; line-height: 1.6;">{{.Requests}}</td>
				</tr>
			</tbody>
		</table>
	</div>
</body>
</html>
`

var cvTemplate = `
<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<style>
	body { font-family: 'Inter', 'Noto Sans JP', 'Hiragino Sans', 'Meiryo', sans-serif; margin: 0; padding: 0; background: #fff; color: #475569; }
	@page { size: A4; margin: 0; }
	.page { width: 210mm; min-height: 297mm; padding: 20mm; box-sizing: border-box; margin: 0 auto; overflow: hidden; page-break-after: always; font-size: 13px; }
	.page:last-child { page-break-after: auto; }
	
	.cv-header-container { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px; }
	.cv-title { font-size: 24px; font-weight: bold; color: #1e293b; letter-spacing: 2px; }
	.cv-info-right { text-align: right; }
	.cv-date { font-size: 12px; margin-bottom: 8px; }
	.cv-name-container { display: flex; align-items: baseline; justify-content: flex-end; }
	.cv-name-label { font-size: 16px; margin-right: 16px; color: #1e293b; }
	.cv-name-value { font-size: 24px; font-weight: normal; color: #1e293b; letter-spacing: 2px; }
	
	.cv-section { margin-bottom: 32px; }
	.cv-section-header { background: #f1f5f9; padding: 12px 16px; font-weight: bold; font-size: 14px; color: #1e293b; border: 1px solid #cbd5e1; border-bottom: none; }
	.cv-section-body { border: 1px solid #cbd5e1; padding: 20px 16px; min-height: 120px; white-space: pre-wrap; line-height: 1.8; color: #334155; }
</style>
</head>
<body>
	<div class="page">
		<div class="cv-header-container">
			<div class="cv-title">職務経歴書</div>
			<div class="cv-info-right">
				<div class="cv-date">{{.Date}} 現在</div>
				<div class="cv-name-container">
					<span class="cv-name-label">氏名:</span>
					<span class="cv-name-value">{{.NameKanji}}</span>
				</div>
			</div>
		</div>

		<div class="cv-section">
			<div class="cv-section-header">職務要約</div>
			<div class="cv-section-body">{{.CvSummary}}</div>
		</div>

		<div class="cv-section">
			<div class="cv-section-header">活かせる経験・知識・技術</div>
			<div class="cv-section-body">{{.CvSkills}}</div>
		</div>

		<div class="cv-section">
			<div class="cv-section-header">期間</div>
			<div class="cv-section-body">{{.CvHistory}}</div>
		</div>
	</div>
</body>
</html>
`
