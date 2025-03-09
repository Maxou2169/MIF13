package fr.univlyon1.m1if.m1if13.users.router;

import fr.univlyon1.m1if.m1if13.users.handler.UserHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.RouterFunctions;
import org.springframework.web.servlet.function.ServerResponse;


@Configuration
public class UserRouter {
    @Bean
    public RouterFunction<ServerResponse> route(UserHandler userHandler) {
        return RouterFunctions.route()
            .GET("/users-details/{userId}", req -> {
                System.out.println("HO"); return userHandler.getUser(req);
            })
            .PUT("/users/{userId}", userHandler::updateUser)
            .GET("/users", userHandler::getAllUsers)
            .POST("/users", userHandler::createUser)
            .DELETE("/users/{userId}", userHandler::deleteUser)
            .build();
    }
}