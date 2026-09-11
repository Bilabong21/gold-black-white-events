package za.brcsa.controller;

import org.springframework.web.bind.annotation.*;
import za.brcsa.model.Branch;
import za.brcsa.repository.BranchRepository;

import java.util.List;

@RestController
@RequestMapping("/api/branches")
@CrossOrigin(origins = "*")
public class BranchController {
    private final BranchRepository branchRepository;

    public BranchController(BranchRepository branchRepository) {
        this.branchRepository = branchRepository;
    }

    @GetMapping
    public List<Branch> list() {
        return branchRepository.findAll();
    }

    @PostMapping
    public Branch create(@RequestBody Branch branch) {
        return branchRepository.save(branch);
    }
}
