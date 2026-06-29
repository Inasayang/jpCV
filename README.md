# jpCV (Japanese Resume Generator)

jpCV is a web application that helps you easily generate and export Japanese-style resumes (履歴書 - Rirekisho) and Curriculum Vitae (CV) directly to a PDF format.

## How to Run

1. **Build:**
   ```bash
   make build
   ```
   *(Alternatively: `docker build -t jpcv -f Dockerfile .`)*

2. **Run:**
   ```bash
   make run
   ```
   *(Alternatively: `docker run -d -p 8080:8080 --name jpcv jpcv`)*

3. **Access the App:**
   Open your browser and navigate to:
   [http://localhost:8080](http://localhost:8080)

4. **Stop:**
   ```bash
   make stop
   ```
   *(Alternatively: `docker stop jpcv && docker rm jpcv`)*
