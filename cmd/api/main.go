package main

import (
	"log"
	nethttp "net/http"

	httpadapter "poc_ecommerce/internal/adapters/http"
	"poc_ecommerce/internal/config"
	sqlitedb "poc_ecommerce/internal/adapters/persistence/sqlite"
)

func main() {
	cfg := config.Load()
	db, err := sqlitedb.Open(cfg.DBPath)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	uploadDir := config.PrepareUploadDir(cfg.UploadDir)
	if cfg.UploadDir != "" && uploadDir == "" {
		log.Printf("aviso: no se pudo crear directorio de uploads %q", cfg.UploadDir)
	}

	srv := httpadapter.NewServer(httpadapter.Config{
		DB:        db,
		JWTSecret: cfg.JWTSecret,
		UploadDir: uploadDir,
		StaticDir: cfg.StaticDir,
	})

	log.Printf("API listening on :%s", cfg.Port)
	if err := nethttp.ListenAndServe(":"+cfg.Port, srv.Routes()); err != nil {
		log.Fatal(err)
	}
}
