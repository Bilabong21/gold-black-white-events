package za.brcsa.users;

import java.util.List;

public interface UserRepository {
    List<User> findAll();
}
