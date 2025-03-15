package fr.univlyon1.m1if.m1if13.users.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import org.springframework.http.MediaType;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;

import fr.univlyon1.m1if.m1if13.users.model.Species;
import fr.univlyon1.m1if.m1if13.users.model.User;

import fr.univlyon1.m1if.m1if13.users.dto.LoginRequestDto;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@AutoConfigureMockMvc
public class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void userShouldWork() throws Exception {
        // User connection test
        User user = new User("toto", "aaaa", Species.VOLEUR, null);
        mockMvc.perform(post("/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(user)))
            .andExpect(status().isCreated());

        // User login test
        LoginRequestDto loginDto = new LoginRequestDto("toto", "aaaa");
        MvcResult result = mockMvc.perform(post("/login")
            .contentType(MediaType.APPLICATION_JSON)
            .header("Origin", "http://localhost")
            .content(objectMapper.writeValueAsString(loginDto)))
        .andExpect(status().isNoContent())
        .andReturn();

        String token = result.getResponse().getHeader("Authorization");
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
        }

        // Token verification test
        mockMvc.perform(get("/authenticate")
            .param("jwt", token)
            .param("origin", "http://localhost"))
        .andExpect(status().isNoContent());

        // New password test
        String login = user.getLogin();
        User newUser = new User(login, "bbbb", Species.POLICIER, null);
        mockMvc.perform(put("/users/" + login)
            .param("userId", login)
            .contentType(MediaType.APPLICATION_JSON)
            .header("Origin", "http://localhost")
            .header("Authorization", "Bearer " + token)
            .content(objectMapper.writeValueAsString(newUser)))
        .andExpect(status().isNoContent());

        // Login with old password test
        mockMvc.perform(post("/login")
            .contentType(MediaType.APPLICATION_JSON)
            .header("Origin", "http://localhost")
            .content(objectMapper.writeValueAsString(loginDto)))
        .andExpect(status().isUnauthorized());

        // Authentification with wrong token test
        mockMvc.perform(get("/authenticate")
            .param("jwt", "wrongToken")
            .param("origin", "http://localhost"))
        .andExpect(status().isBadRequest());

        // Login with new password test
        loginDto = new LoginRequestDto(login, "bbbb");
        mockMvc.perform(post("/login")
            .contentType(MediaType.APPLICATION_JSON)
            .header("Origin", "http://localhost")
            .content(objectMapper.writeValueAsString(loginDto)))
        .andExpect(status().isNoContent());

        // Get details of user test
        mockMvc.perform(get("/users/" + login)
            .param("userId", login)
            .header("Authorization", "Bearer " + token))
        .andExpect(status().isOk());

        // Logout test
        mockMvc.perform(post("/logout")
            .requestAttr("username", login)
            .header("Authorization", "Bearer " + token)
            .header("Origin", "http://localhost"))
        .andExpect(status().isNoContent());

        // Get details of user after logout test
        mockMvc.perform(get("/users/" + login)
            .param("userId", login)
            .header("Authorization", "Bearer " + token))
        .andExpect(status().isUnauthorized());

        // Delete user test
        mockMvc.perform(delete("/users/" + login)
            .param("userId", login))
        .andExpect(status().isNoContent());

        // Get details of deleted user test
        mockMvc.perform(get("/users/" + login)
            .param("userId", login)
            .header("Authorization", "Bearer " + token))
        .andExpect(status().isUnauthorized());

    }


    
}