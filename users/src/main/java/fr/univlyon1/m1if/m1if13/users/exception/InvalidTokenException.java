package fr.univlyon1.m1if.m1if13.users.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(value= HttpStatus.UNAUTHORIZED, reason="Token invalide (mauvaise origine, expiré, etc...)")  // 404
public class InvalidTokenException extends RuntimeException {
    public InvalidTokenException() {
        super();
    }
}
