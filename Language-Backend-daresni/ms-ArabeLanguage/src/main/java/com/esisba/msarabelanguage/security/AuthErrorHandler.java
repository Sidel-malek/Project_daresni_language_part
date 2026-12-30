package com.esisba.msarabelanguage.security;

import feign.FeignException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Un refus d'auth-service (jeton invalide, rôle insuffisant) doit rester un 401/403, pas un 500. */
@RestControllerAdvice
public class AuthErrorHandler {

    @ExceptionHandler(FeignException.Unauthorized.class)
    ResponseEntity<String> unauthorized() {
        return ResponseEntity.status(401).body("Unauthorized");
    }

    @ExceptionHandler(FeignException.Forbidden.class)
    ResponseEntity<String> forbidden() {
        return ResponseEntity.status(403).body("Forbidden");
    }
}
