package handler

import (
	"encoding/json"
	"net/http"

	"bettercv/internal/generator"
	"bettercv/internal/model"

	"github.com/gin-gonic/gin"
)

func HandleGeneratePDF(c *gin.Context) {
	// Read the raw body bytes first
	rawBody, err := c.GetRawData()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to read body"})
		return
	}

	var data model.ResumeData
	// We must unmarshal manually because GetRawData consumes the body
	if err := json.Unmarshal(rawBody, &data); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	pdfBytes, err := generator.GeneratePDF(data, rawBody)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate PDF: " + err.Error()})
		return
	}

	c.Header("Content-Disposition", "attachment; filename=resume.pdf")
	c.Data(http.StatusOK, "application/pdf", pdfBytes)
}


func HandleParsePDF(c *gin.Context) {
	file, err := c.FormFile("pdf")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No pdf file uploaded"})
		return
	}

	f, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer f.Close()

	// Read the entire file
	pdfBytes := make([]byte, file.Size)
	_, err = f.Read(pdfBytes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read file: " + err.Error()})
		return
	}

	rawJsonBytes, err := generator.ParsePDF(pdfBytes)
	if err != nil {
		// Return 400 because this means the file is not a valid MyCV PDF
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to parse PDF: " + err.Error()})
		return
	}

	c.Data(http.StatusOK, "application/json", rawJsonBytes)
}
