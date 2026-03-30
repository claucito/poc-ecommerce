package errors

import "errors"

var (
	ErrCartInvalid   = errors.New("carrito inválido o vacío")
	ErrStock         = errors.New("stock insuficiente")
	ErrCouponInvalid = errors.New("cupón no válido o expirado")
)
