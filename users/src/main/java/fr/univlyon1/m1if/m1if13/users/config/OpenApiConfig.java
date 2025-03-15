package fr.univlyon1.m1if.m1if13.users.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Bean;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

/**
 * Configuration de l'API ouverte.
 */
@Configuration
public class OpenApiConfig {
   @Bean
   public OpenAPI customOpenAPI() {
       return new OpenAPI()
               .info(new Info()
               .title("Documentation de l'API")
               .version("1.0")
               .description("Documentation OpenAPI pour les opérations utilisateur"));
   }
}
