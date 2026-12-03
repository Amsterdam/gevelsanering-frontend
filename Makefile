.PHONY: build up down logs push test dev clean

dc = docker compose

REGISTRY ?= 127.0.0.1:5001
REPOSITORY ?= ams-woon/gevelsanering/frontend
VERSION ?= latest
PORT ?= 8081

export REGISTRY REPOSITORY VERSION PORT

build:
	$(dc) build

up:
	$(dc) up -d --build

down:
	$(dc) down

logs:
	$(dc) logs -f

push:
	$(dc) push

test:
	npm run typecheck
	npm run build

dev:
	npm start

clean:
	$(dc) down -v --remove-orphans