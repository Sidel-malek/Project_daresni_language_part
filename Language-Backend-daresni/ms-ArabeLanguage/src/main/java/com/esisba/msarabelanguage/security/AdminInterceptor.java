package com.esisba.msarabelanguage.security;

import com.esisba.msarabelanguage.proxies.StudentProxy;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.cors.CorsUtils;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.HandlerInterceptor;

/** Réserve /admin/** aux administrateurs. Le jeton et le rôle sont vérifiés par auth-service. */
@Component
public class AdminInterceptor implements HandlerInterceptor {

    // ObjectProvider : évite un cycle entre la configuration MVC et le client Feign
    private final ObjectProvider<StudentProxy> authProxy;

    public AdminInterceptor(ObjectProvider<StudentProxy> authProxy) {
        this.authProxy = authProxy;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (CorsUtils.isPreFlightRequest(request)) {
            return true;
        }
        String token = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No token provided");
        }
        if (!"admin".equals(authProxy.getObject().getRole(token))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Forbidden");
        }
        return true;
    }
}
