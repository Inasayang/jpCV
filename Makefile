build:
	docker build -t jpcv -f Dockerfile .

run:
	docker run -d -p 8080:8080 --name jpcv jpcv

stop:
	docker stop jpcv || true
	docker rm jpcv || true
