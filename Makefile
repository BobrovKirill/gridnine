.PHONY: run install build test coverage

run:
	npm run start

install:
	npm ci

build:
	npm run build

test:
	npm test

coverage:
	npm run test:coverage
