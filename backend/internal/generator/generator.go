package generator

import (
	"bytes"
	"context"
	"encoding/binary"
	"errors"
	"html/template"
	"os"
	"path/filepath"

	"bettercv/internal/model"

	"github.com/chromedp/cdproto/page"
	"github.com/chromedp/chromedp"
)

var resumeTemplate = `
<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<style>
	body { font-family: 'Hiragino Mincho ProN', 'MS Mincho', serif; margin: 0; padding: 0; background: #fff; }
	.valign-top { vertical-align: top; }
	.no-padding { padding: 0; }
	.no-border { border: none; }
	.circle { display: inline-block; width: 28px; height: 28px; line-height: 28px; text-align: center; border: 1px solid #333; border-radius: 50%; margin: 0 4px; }
	.no-circle { display: inline-block; width: 28px; height: 28px; line-height: 28px; text-align: center; border: 1px solid transparent; margin: 0 4px; }
	@page { size: A4; margin: 0; }
	.page { width: 210mm; height: 297mm; padding: 20mm; box-sizing: border-box; margin: 0 auto; overflow: hidden; page-break-after: always; }
	.page:last-child { page-break-after: auto; }
	.title { font-size: 24px; font-weight: bold; text-align: center; letter-spacing: 5px; margin-bottom: 20px; }
	table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; }
	th, td { border: 1px solid #333; padding: 8px; }
	.text-center { text-align: center; }
	.text-right { text-align: right; }
	.fw-bold { font-weight: bold; }
	.bg-light { background-color: #f8f9fa; }
	.photo-box { width: 40mm; height: 50mm; border: 1px solid #333; text-align: center; display: flex; align-items: center; justify-content: center; overflow: hidden; margin-left: auto; }
	.photo-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
	.name-kana { font-size: 10px; margin-bottom: 4px; }
	.sub-text { font-size: 10px; color: #666; }
</style>
</head>
<body>
	<div class="page">
		<!-- Block 1: Basic Info -->
		<table class="resume-table" style="margin-bottom: 20px; width: 100%; border-collapse: collapse; table-layout: fixed;">
			<colgroup>
				<col style="width: 15%;" />
				<col style="width: 35%;" />
				<col style="width: 20%;" />
				<col style="width: 15%;" />
				<col style="width: 40mm;" />
			</colgroup>
			<tbody>
				<tr>
					<td style="padding: 8px; border: 1px solid #ddd; background: #f8f9fa; font-weight: bold;">履歴書</td>
					<td colspan="3" style="padding: 8px; border: 1px solid #ddd; background: #f8f9fa; text-align: right;">{{.Date}}</td>
					<td rowspan="4" style="padding: 0; border: 1px solid #ddd; text-align: center; vertical-align: middle; background: #fff;">
						{{if .PhotoBase64}}
						<img src="{{.PhotoBase64 | safeURL}}" style="max-width: 100%; max-height: 100%; object-fit: contain;" alt="写真" />
						{{else}}
						<span style="color: #999;">写真貼付位置</span>
						{{end}}
					</td>
				</tr>
				<tr>
					<td colspan="4" style="border: 1px solid #ddd; padding: 8px; border-bottom: 1px dotted #ccc;">
						<div style="font-size: 10px; color: #666;">ふりがな &nbsp;&nbsp;&nbsp; {{.NameFurigana}}</div>
					</td>
				</tr>
				<tr>
					<td colspan="4" style="border: 1px solid #ddd; padding: 8px; border-top: none; height: 60px;">
						<span style="font-size: 10px;">氏名</span>
						<div style="font-size: 24px; font-weight: bold; text-align: center; letter-spacing: 5px; margin-top: -10px;">{{.NameKanji}}</div>
					</td>
				</tr>
				<tr>
					<td colspan="2" style="border: 1px solid #ddd; padding: 8px; text-align: center;">
						{{.BirthYear}}年 {{.BirthMonth}}月 {{.BirthDay}}日生 (満 {{.Age}}歳)
					</td>
					<td style="border: 1px solid #ddd; padding: 8px; text-align: center;">
						国籍：{{.Nationality}}
					</td>
					<td style="border: 1px solid #ddd; padding: 8px; text-align: center; white-space: nowrap;">
						{{if eq .Gender "男"}}<span style="border: 1px solid #000; border-radius: 50%; padding: 2px 6px;">男</span> ・ 女{{else if eq .Gender "女"}}男 ・ <span style="border: 1px solid #000; border-radius: 50%; padding: 2px 6px;">女</span>{{else}}男 ・ 女{{end}}
					</td>
				</tr>
				<tr>
					<td colspan="4" style="border: 1px solid #ddd; padding: 8px; border-bottom: 1px dotted #ccc;">
						<div style="font-size: 10px; color: #666;">ふりがな &nbsp;&nbsp;&nbsp; {{.AddressFuri}}</div>
					</td>
					<td style="border: 1px solid #ddd; padding: 8px; vertical-align: top;">
						<div style="font-size: 10px; color: #666;">電話番号</div>
						<div>{{.Phone}}</div>
					</td>
				</tr>
				<tr>
					<td colspan="4" style="border: 1px solid #ddd; padding: 8px; border-top: none; height: 60px;">
						<span style="font-size: 10px; margin-right: 10px;">現住所</span> 〒{{.PostalCode}}<br/>
						<div style="text-align: center; margin-top: 10px;">{{.Address}}</div>
					</td>
					<td style="border: 1px solid #ddd; padding: 8px; vertical-align: top;">
						<div style="font-size: 10px; color: #666;">メールアドレス</div>
						<div style="word-break: break-all;">{{.Email}}</div>
					</td>
				</tr>
			</tbody>
		</table>

		<!-- Block 2: Education / Work -->
		<table class="resume-table" style="margin-bottom: 20px; width: 100%; border-collapse: collapse;">
			<thead>
				<tr>
					<th style="width: 15%; border: 1px solid #ddd; padding: 8px; background: #f8f9fa; text-align: center; font-weight: normal;">年</th>
					<th style="width: 10%; border: 1px solid #ddd; padding: 8px; background: #f8f9fa; text-align: center; font-weight: normal;">月</th>
					<th style="border: 1px solid #ddd; padding: 8px; background: #f8f9fa; text-align: center; font-weight: normal;">学歴・職歴</th>
				</tr>
			</thead>
			<tbody>
				{{range .Histories}}
				<tr>
					<td style="border: 1px solid #ddd; padding: 8px; text-align: center;">{{if .Year}}{{.Year}}{{end}}</td>
					<td style="border: 1px solid #ddd; padding: 8px; text-align: center;">{{if .Month}}{{.Month}}{{end}}</td>
					<td style="border: 1px solid #ddd; padding: 8px; text-align: {{if eq .Text "現在に至る"}}right{{else if and (eq .Year "") (eq .Month "")}}center{{else}}left{{end}}; padding-left: {{if and (eq .Year "") (eq .Month "")}}8px{{else}}20px{{end}}; padding-right: {{if eq .Text "現在に至る"}}40px{{else}}8px{{end}}; white-space: pre-wrap;">{{.Text}}</td>
				</tr>
				{{end}}
			</tbody>
		</table>
	</div>

	<!-- PAGE 2 -->
	<div class="page">
		<!-- Block 3: Licenses -->
		<table class="resume-table" style="margin-bottom: 20px; width: 100%; border-collapse: collapse;">
			<thead>
				<tr>
					<th style="width: 15%; border: 1px solid #ddd; padding: 8px; background: #f8f9fa; text-align: center; font-weight: normal;">年</th>
					<th style="width: 10%; border: 1px solid #ddd; padding: 8px; background: #f8f9fa; text-align: center; font-weight: normal;">月</th>
					<th style="border: 1px solid #ddd; padding: 8px; background: #f8f9fa; text-align: center; font-weight: normal;">免許・資格</th>
				</tr>
			</thead>
			<tbody>
				{{if eq (len .Licenses) 0}}
				<tr>
					<td colspan="3" style="border: 1px solid #ddd; height: 60px;"></td>
				</tr>
				{{else}}
				{{range .Licenses}}
				<tr>
					<td style="border: 1px solid #ddd; padding: 8px; text-align: center;">{{if .Year}}{{.Year}}{{end}}</td>
					<td style="border: 1px solid #ddd; padding: 8px; text-align: center;">{{if .Month}}{{.Month}}{{end}}</td>
					<td style="border: 1px solid #ddd; padding: 8px; text-align: left; padding-left: 20px; white-space: pre-wrap;">{{.Text}}</td>
				</tr>
				{{end}}
				{{end}}
			</tbody>
		</table>

		<!-- Block 4: Motivation & Conditions -->
		<table class="resume-table" style="margin-bottom: 20px; width: 100%; border-collapse: collapse; table-layout: fixed;">
			<tbody>
				<tr>
					<td rowspan="3" style="border: 1px solid #ddd; padding: 0; vertical-align: top; width: 70%;">
						<div style="background: #f8f9fa; padding: 8px; border-bottom: 1px solid #ddd;">志望の動機、特技</div>
						<div style="padding: 8px; min-height: 120px; white-space: pre-wrap;">{{.Motivation}}</div>
					</td>
					<td colspan="2" style="border: 1px solid #ddd; border-left: none; padding: 8px; vertical-align: top; height: 1px;">
						<span style="font-size: 10px; color: #666;">通勤時間</span><br/>
						{{.CommuteTime}}
					</td>
				</tr>
				<tr>
					<td colspan="2" style="border: 1px solid #ddd; border-left: none; border-top: none; padding: 8px; vertical-align: top; height: 1px;">
						<span style="font-size: 10px; color: #666;">扶養家族 (配偶者を除く)</span><br/>
						{{.Dependents}} 人
					</td>
				</tr>
				<tr>
					<td style="border: 1px solid #ddd; border-left: none; border-top: none; padding: 8px; width: 15%; vertical-align: top; text-align: center;">
						<span style="font-size: 10px; color: #666;">配偶者</span><br/>
						<span class="{{if .Spouse}}circle{{else}}no-circle{{end}}">有</span>
						<span class="{{if not .Spouse}}circle{{else}}no-circle{{end}}">無</span>
					</td>
					<td style="border: 1px solid #ddd; border-left: none; border-top: none; padding: 8px; width: 15%; vertical-align: top; text-align: center;">
						<span style="font-size: 10px; color: #666;">配偶者の扶養義務</span><br/>
						<span class="{{if .SpouseSupport}}circle{{else}}no-circle{{end}}">有</span>
						<span class="{{if not .SpouseSupport}}circle{{else}}no-circle{{end}}">無</span>
					</td>
				</tr>
			</tbody>
		</table>

		<!-- Block 5: Requests -->
		<table class="resume-table" style="width: 100%; border-collapse: collapse;">
			<tbody>
				<tr>
					<td style="background: #f8f9fa; padding: 8px; border: 1px solid #ddd;">本人希望記入欄</td>
				</tr>
				<tr>
					<td style="border: 1px solid #ddd; padding: 8px; min-height: 80px; white-space: pre-wrap;">{{.Requests}}</td>
				</tr>
			</tbody>
		</table>
	</div>
</body>
</html>
`

// GenerateHTML generates an HTML string from the ResumeData
func GenerateHTML(data model.ResumeData) (string, error) {
	tmplString := resumeTemplate
	if data.TemplateId == "jis" {
		tmplString = jisTemplate
	} else if data.TemplateId == "cv" {
		tmplString = cvTemplate
	}

	tmpl, err := template.New("resume").Funcs(template.FuncMap{
		"safeURL": func(s string) template.URL {
			return template.URL(s)
		},
	}).Parse(tmplString)
	if err != nil {
		return "", err
	}

	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, data); err != nil {
		return "", err
	}

	return buf.String(), nil
}

// GeneratePDF generates a PDF file from the ResumeData using chromedp
func GeneratePDF(data model.ResumeData, rawJSON []byte) ([]byte, error) {
	htmlStr, err := GenerateHTML(data)
	if err != nil {
		return nil, err
	}

	ctx, cancel := chromedp.NewContext(context.Background())
	defer cancel()

	// Write HTML to a temporary file
	tmpFile := filepath.Join(os.TempDir(), "resume.html")
	if err := os.WriteFile(tmpFile, []byte(htmlStr), 0644); err != nil {
		return nil, err
	}
	defer os.Remove(tmpFile)

	var pdfBuffer []byte
	err = chromedp.Run(ctx,
		chromedp.Navigate("file:///"+filepath.ToSlash(tmpFile)),
		chromedp.ActionFunc(func(ctx context.Context) error {
			buf, _, err := page.PrintToPDF().
				WithPrintBackground(true).
				WithMarginTop(0).
				WithMarginBottom(0).
				WithMarginLeft(0).
				WithMarginRight(0).
				WithPreferCSSPageSize(true).
				Do(ctx)
			if err != nil {
				return err
			}
			pdfBuffer = buf
			return nil
		}),
	)
	if err != nil {
		return nil, err
	}

	// Append JSON data and magic footer
	if len(rawJSON) > 0 {
		var buf bytes.Buffer
		buf.Write(pdfBuffer)
		buf.Write(rawJSON)
		
		lenBuf := make([]byte, 8)
		binary.LittleEndian.PutUint64(lenBuf, uint64(len(rawJSON)))
		buf.Write(lenBuf)
		
		buf.WriteString("MYCV_JSON_V1")
		pdfBuffer = buf.Bytes()
	}

	return pdfBuffer, nil
}

// ParsePDF extracts raw JSON from a generated PDF file
func ParsePDF(pdfData []byte) ([]byte, error) {
	magic := "MYCV_JSON_V1"
	magicLen := len(magic)
	footerLen := 8 + magicLen

	if len(pdfData) < footerLen {
		return nil, errors.New("file is too small to contain valid MyCV signature")
	}

	fileMagic := string(pdfData[len(pdfData)-magicLen:])
	if fileMagic != magic {
		return nil, errors.New("not a MyCV generated PDF (signature missing)")
	}

	payloadLen := binary.LittleEndian.Uint64(pdfData[len(pdfData)-footerLen : len(pdfData)-magicLen])

	if uint64(len(pdfData)) < uint64(footerLen)+payloadLen {
		return nil, errors.New("corrupt payload length")
	}

	jsonBytes := pdfData[uint64(len(pdfData))-uint64(footerLen)-payloadLen : uint64(len(pdfData))-uint64(footerLen)]

	return jsonBytes, nil
}

