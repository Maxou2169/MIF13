package fr.univlyon1.m1if.m1if13.users.util;

import fr.univlyon1.m1if.m1if13.users.dao.UserDao;
import fr.univlyon1.m1if.m1if13.users.model.Species;
import fr.univlyon1.m1if.m1if13.users.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import javax.naming.NameAlreadyBoundException;

@Component
public class StartLoader {
    @Autowired
    private UserDao userDao;


    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        User u = new User("admin", "admin", Species.ADMIN, "NOTHING HERE");
        try {
            this.userDao.add(u);
        } catch (NameAlreadyBoundException e) {
            return;
        }
    }
}
