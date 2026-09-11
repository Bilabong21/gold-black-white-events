package za.brcsa.graphql;

import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;
import za.brcsa.users.User;
import za.brcsa.users.UserService;

import java.util.List;

@Controller
public class UserGraphQLResolver {
    private final UserService userService;

    public UserGraphQLResolver(UserService userService) {
        this.userService = userService;
    }

    @QueryMapping
    public List<User> users() {
        return userService.getAllUsers();
    }
}
