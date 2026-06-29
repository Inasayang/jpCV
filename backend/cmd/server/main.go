package main

import (
	"log"

	"bettercv/internal/handler"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	r := gin.Default()

	// Enable CORS for frontend
	r.Use(cors.Default())

	r.POST("/api/resume/pdf", handler.HandleGeneratePDF)
	r.POST("/api/resume/parse", handler.HandleParsePDF)

	// Serve static files for frontend in standalone mode
	r.Static("/assets", "./dist/assets")
	r.StaticFile("/vite.svg", "./dist/vite.svg")
	
	// Support SPA routing (React Router)
	r.NoRoute(func(c *gin.Context) {
		// Only serve index.html for non-API routes
		if len(c.Request.URL.Path) < 5 || c.Request.URL.Path[:5] != "/api/" {
			c.File("./dist/index.html")
			return
		}
		c.JSON(404, gin.H{"error": "API route not found"})
	})

	log.Println("Server starting on :8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}
