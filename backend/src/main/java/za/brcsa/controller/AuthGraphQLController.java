package za.brcsa.controller;

import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.stereotype.Controller;
import za.brcsa.model.Profile;
import za.brcsa.security.JwtUtil;
import za.brcsa.service.ProfileService;

import java.util.Map;

@Controller
public class AuthGraphQLController {

    private final ProfileService profileService;
    private final JwtUtil jwtUtil;

    public AuthGraphQLController(ProfileService profileService, JwtUtil jwtUtil) {
        this.profileService = profileService;
        this.jwtUtil = jwtUtil;
    }

    @MutationMapping
    public Map<String, Object> register(@Argument Map<String, Object> input) {
        Profile profile = profileService.register(input);
        String token = jwtUtil.generateToken(profile.getEmail(), profile.getRole());
        return Map.of("token", token, "expiresIn", 86400, "profile", profile);
    }

    @MutationMapping
    public Map<String, Object> login(@Argument String email, @Argument String password) {
        Profile profile = profileService.authenticate(email, password);
        String token = jwtUtil.generateToken(profile.getEmail(), profile.getRole());
        return Map.of("token", token, "expiresIn", 86400, "profile", profile);
    }
}
