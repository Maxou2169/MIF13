package fr.univlyon1.m1if.m1if13.users.interceptor;

import fr.univlyon1.m1if.m1if13.users.model.User;
import fr.univlyon1.m1if.m1if13.users.util.UserTokenProvider;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.ModelAndView;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import fr.univlyon1.m1if.m1if13.users.dao.UserDao;

import javax.naming.NameNotFoundException;

import org.springframework.stereotype.Component;

@Component
public class TokenInterceptor implements HandlerInterceptor {
    private final UserTokenProvider userTokenProvider;

    private final UserDao userDao;

    public TokenInterceptor(UserTokenProvider userTokenProvider, UserDao userDao) {
        this.userTokenProvider = userTokenProvider;
        this.userDao = userDao;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String path = request.getRequestURI();
        String method = request.getMethod();

        boolean isLoginPost = "/login".equals(path) && "POST".equalsIgnoreCase(method);
        boolean isUserPut = path.matches("^/users/[^/]+$") && ("PUT".equalsIgnoreCase(method) || "DELETE".equalsIgnoreCase(method));

        if (isLoginPost || isUserPut) {
            return true;
        }

        return false;
    }


    @Override
    public void postHandle(HttpServletRequest request, HttpServletResponse response, Object handler, ModelAndView modelAndView) {
        if ("DELETE".equalsIgnoreCase(request.getMethod())) {
            return;
        }

        String login = response.getHeader("user");
        try {
            User user = userDao.findOne(login);
            String origin = request.getHeader("Origin");
            String token = userTokenProvider.generateToken(user, origin);
            response.setHeader("Authorization", "Bearer " + token);
        } catch (NameNotFoundException e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        }
    }
}
