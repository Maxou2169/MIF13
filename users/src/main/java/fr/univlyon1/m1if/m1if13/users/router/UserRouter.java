package fr.univlyon1.m1if.m1if13.users.router;

import fr.univlyon1.m1if.m1if13.users.dto.UserResponseDto;
import fr.univlyon1.m1if.m1if13.users.dto.UsersResponseDto;
import fr.univlyon1.m1if.m1if13.users.handler.UserHandler;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import org.springdoc.core.annotations.RouterOperation;
import org.springdoc.core.annotations.RouterOperations;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.RouterFunctions;
import org.springframework.web.servlet.function.ServerResponse;
import org.springframework.web.bind.annotation.RequestMethod;

@Configuration
public class UserRouter {
    @Bean
    @RouterOperations({
        @RouterOperation(
            path = "/users", 
            method = RequestMethod.GET,
            beanClass = UserHandler.class, 
            beanMethod = "getAllUsers",
            operation = @Operation(
                operationId = "getAllUsers",
                summary = "Récupérer tous les utilisateurs", 
                description = "Retourne la liste de tous les utilisateurs sous forme de DTO.",
                responses = {
                    @ApiResponse(responseCode = "200", description = "Liste des utilisateurs récupérée avec succès",
                        content = @Content(mediaType = "application/json", schema = @Schema(implementation = UsersResponseDto.class)))
                }
            )
        ),
        @RouterOperation(
            path = "/users", 
            method = RequestMethod.POST,
            beanClass = UserHandler.class, 
            beanMethod = "createUser",
            operation = @Operation(
                operationId = "createUser",
                summary = "Créer un nouvel utilisateur", 
                description = "Ajoute un utilisateur à la base de données.",
                responses = {
                    @ApiResponse(responseCode = "201", description = "Utilisateur créé"),
                    @ApiResponse(responseCode = "409", description = "Conflit : l'utilisateur existe déjà")
                }
            )
        ),
        @RouterOperation(
            path = "/users/{userId}",
            method = RequestMethod.GET,
            beanClass = UserHandler.class, 
            beanMethod = "getUser",
            operation = @Operation(
                operationId = "getUser",
                summary = "Récupérer un utilisateur", 
                description = "Retourne les informations d'un utilisateur spécifique.",
                parameters = {
                    @Parameter(name = "userId", in = ParameterIn.PATH, description = "Identifiant de l'utilisateur")
                },
                responses = {
                    @ApiResponse(responseCode = "200", description = "Utilisateur trouvé",
                        content = @Content(mediaType = "application/json", schema = @Schema(implementation = UserResponseDto.class))),
                    @ApiResponse(responseCode = "404", description = "Utilisateur non trouvé")
                }
            )
        ),
        @RouterOperation(
            path = "/users/{userId}",
            method = RequestMethod.PUT,
            beanClass = UserHandler.class, 
            beanMethod = "updateUser",
            operation = @Operation(
                operationId = "updateUser",
                summary = "Mettre à jour un utilisateur", 
                description = "Modifie les informations d'un utilisateur existant.",
                parameters = {
                    @Parameter(name = "userId", in = ParameterIn.PATH, description = "Identifiant de l'utilisateur"),
                    @Parameter(name = "Origin", in = ParameterIn.HEADER, description = "Origine de la requête")
                },
                responses = {
                    @ApiResponse(responseCode = "201", description = "Utilisateur créé"),
                    @ApiResponse(responseCode = "204", description = "Utilisateur mis à jour"),
                    @ApiResponse(responseCode = "400", description = "Requête invalide")
                }
            )
        ),
        @RouterOperation(
            path = "/users/{userId}",
            method = RequestMethod.DELETE,
            beanClass = UserHandler.class, 
            beanMethod = "deleteUser",
            operation = @Operation(
                operationId = "deleteUser",
                summary = "Supprimer un utilisateur", 
                description = "Supprime un utilisateur par son ID.",
                parameters = {
                    @Parameter(name = "userId", in = ParameterIn.PATH, description = "Identifiant de l'utilisateur")
                },
                responses = {
                    @ApiResponse(responseCode = "204", description = "Utilisateur supprimé"),
                    @ApiResponse(responseCode = "404", description = "Utilisateur non trouvé")
                }
            )
        )
    })
    public RouterFunction<ServerResponse> route(UserHandler userHandler) {
        return RouterFunctions.route()
            .GET("/users", userHandler::getAllUsers)
            .POST("/users", userHandler::createUser)
            .GET("/users/{userId}", userHandler::getUser)
            .GET("/users/{userId}/picture", userHandler::getPicture)
            .PUT("/users/{userId}", userHandler::updateUser)
            .DELETE("/users/{userId}", userHandler::deleteUser)
            .build();
    }
}