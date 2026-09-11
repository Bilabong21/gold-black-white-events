package za.brcsa.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import za.brcsa.model.User;
import za.brcsa.security.JwtUtil;
import za.brcsa.service.UserService;
import za.brcsa.util.PasswordValidator;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserService userService;
    private final JwtUtil jwtUtil;

    public AuthController(UserService userService, JwtUtil jwtUtil) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");
        List<String> errors = PasswordValidator.validate(password);
        if (!errors.isEmpty()) {
            HashMap<String, Object> resp = new HashMap<>();
            resp.put("errors", errors);
            resp.put("policy", PasswordValidator.policy());
            return ResponseEntity.badRequest().body(resp);
        }

        try {
            User u = userService.register(email, password, "USER");
            return ResponseEntity.ok(Map.of("id", u.getId(), "email", u.getEmail()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/password-policy")
    public ResponseEntity<?> passwordPolicy() {
        return ResponseEntity.ok(PasswordValidator.policy());
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");
        var opt = userService.findByEmail(email);
        if (opt.isEmpty()) return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        User u = opt.get();
        if (!userService.checkPassword(u, password)) return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        String token = jwtUtil.generateToken(u.getEmail(), u.getRoles() == null ? "USER" : u.getRoles());
        return ResponseEntity.ok(Map.of("token", token, "expiresIn", 86400));
    }
}
