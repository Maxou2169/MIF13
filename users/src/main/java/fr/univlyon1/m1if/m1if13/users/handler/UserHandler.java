package fr.univlyon1.m1if.m1if13.users.handler;

import fr.univlyon1.m1if.m1if13.users.dto.UsersResponseDto;
import fr.univlyon1.m1if.m1if13.users.model.User;
import fr.univlyon1.m1if.m1if13.users.service.UserResourceService;
import jakarta.servlet.ServletException;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.function.ServerRequest;
import org.springframework.web.servlet.function.ServerResponse;

import javax.naming.NameAlreadyBoundException;
import javax.naming.NameNotFoundException;

import java.io.IOException;
import java.net.URI;

import static org.springframework.web.servlet.function.ServerResponse.ok;
import static org.springframework.web.servlet.function.ServerResponse.created;
import static org.springframework.web.servlet.function.ServerResponse.noContent;
import static org.springframework.web.servlet.function.ServerResponse.notFound;
import static org.springframework.web.servlet.function.ServerResponse.status;

@Component
public class UserHandler {

    private final UserResourceService userResourceService;

    public UserHandler(UserResourceService userResourceService) {
        this.userResourceService = userResourceService;
    }

    public ServerResponse getAllUsers(ServerRequest request) {
        UsersResponseDto users = userResourceService.getAllUsersDto();
        return ok().contentType(MediaType.APPLICATION_JSON).body(users);
    }

    public ServerResponse createUser(ServerRequest request) {
        try {
            User user = request.body(User.class);
            URI location = userResourceService.createUser(user);
            return created(location).build();
        } catch (NameAlreadyBoundException e) {
            return status(HttpStatus.CONFLICT).build();
        } catch (ServletException | IOException e) {
            return status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    public ServerResponse getUser(ServerRequest request) {
        String userId = request.pathVariable("userId");
        System.out.println("getUser handler called with userId: " + userId);
        try {
            return ok().contentType(MediaType.APPLICATION_JSON).body(
                    userResourceService.getUser(userId)
            );
        } catch (NameNotFoundException e) {
            return notFound().build();
        }
    }

    public ServerResponse updateUser(ServerRequest request) {
        String userId = request.pathVariable("userId");
        String origin = request.headers().header("Origin").get(0);
        User user;
        try {
            user = request.body(User.class);
        } catch (ServletException | IOException e) {
            return status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
        try {
            userResourceService.createUser(user);
            return created(URI.create("users/" + userId)).build();
        } catch (NameAlreadyBoundException e) {
            userResourceService.updateUser(userId, user, origin);
            return noContent().header("user", userId).build();
        }
    }

    public ServerResponse deleteUser(ServerRequest request) {
        String userId = request.pathVariable("userId");
        try {
            userResourceService.deleteUser(userId);
            return noContent().build();
        } catch (NameNotFoundException e) {
            return notFound().build();
        }
    }


    public ServerResponse getPicture(ServerRequest request) {
        String userId = request.pathVariable("userId");
        try {
            return ok().body(this.userResourceService.getPicture(userId));
        } catch (NameNotFoundException e) {
            return status(HttpStatus.NOT_FOUND).build();
        }
    }
}