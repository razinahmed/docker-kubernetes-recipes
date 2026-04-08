FROM golang:1.20 as build
WORKDIR /go/src/app
COPY . .
RUN go build -o /go/bin/app

FROM gcr.io/distroless/base-debian11
COPY --from=build /go/bin/app /
CMD ["/app"]