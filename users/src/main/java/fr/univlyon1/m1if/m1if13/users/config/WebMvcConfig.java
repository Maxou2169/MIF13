package fr.univlyon1.m1if.m1if13.users.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;

import fr.univlyon1.m1if.m1if13.users.interceptor.TokenInterceptor;

/**
 * Classe de configuration principale.
 */
@Configuration
@EnableWebMvc
public class WebMvcConfig implements WebMvcConfigurer {

    @Autowired
    private TokenInterceptor tokenInterceptor;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Common CORS configuration
        CorsRegistration registration = registry.addMapping("/**") // Apply to all paths
                .allowedOrigins("https://editor-next.swagger.io", "http://localhost", "http://127.0.0.1", 
                    "http://localhost:8080", "https://192.168.75.103", "http://192.168.75.103:8080", 
                    "http://localhost:8081", "http://127.0.0.1:8081", "http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("Authorization", "Content-Type")
                .exposedHeaders("Authorization", "Content-Type", "Location", "Link")
                .allowCredentials(true)
                .maxAge(3600);
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(tokenInterceptor).addPathPatterns("/login","/users/*");
    }
}
