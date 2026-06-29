package model

type ResumeData struct {
	TemplateId    string        `json:"templateId"`
	Date          string        `json:"date"` // e.g. 2026年6月26日
	PhotoBase64   string        `json:"photoBase64"` // Base64 encoded image
	NameKanji     string        `json:"nameKanji"`
	NameFurigana  string        `json:"nameFurigana"`
	BirthYear     string        `json:"birthYear"`
	BirthMonth    string        `json:"birthMonth"`
	BirthDay      string        `json:"birthDay"`
	Age           string        `json:"age"`
	Gender        string        `json:"gender"`
	Nationality   string        `json:"nationality"`
	PostalCode    string        `json:"postalCode"`
	Address       string        `json:"address"`
	AddressFuri   string        `json:"addressFuri"`
	Phone         string        `json:"phone"`
	Email         string        `json:"email"`
	Histories     []HistoryItem `json:"histories"`
	Licenses      []LicenseItem `json:"licenses"`
	Motivation    string        `json:"motivation"`
	CommuteTime   string        `json:"commuteTime"`
	Dependents    string        `json:"dependents"`
	Spouse        bool          `json:"spouse"`
	SpouseSupport bool          `json:"spouseSupport"`
	Requests      string        `json:"requests"`

	// Fields for CV template
	CvSummary string `json:"cvSummary"`
	CvSkills  string `json:"cvSkills"`
	CvHistory string `json:"cvHistory"`
}

type HistoryItem struct {
	Year  string `json:"year"`
	Month string `json:"month"`
	Text  string `json:"text"`
}

type LicenseItem struct {
	Year  string `json:"year"`
	Month string `json:"month"`
	Text  string `json:"text"`
}
