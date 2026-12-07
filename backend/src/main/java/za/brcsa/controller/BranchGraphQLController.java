package za.brcsa.controller;

import org.springframework.graphql.data.method.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import za.brcsa.model.Branch;
import za.brcsa.service.BranchService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Controller
public class BranchGraphQLController {

    private final BranchService branchService;

    public BranchGraphQLController(BranchService branchService) {
        this.branchService = branchService;
    }

    @QueryMapping
    public List<Branch> branches() {
        return branchService.findAll();
    }

    @QueryMapping
    public Branch branch(@Argument String id) {
        return branchService.findById(UUID.fromString(id)).orElse(null);
    }

    @MutationMapping
    @PreAuthorize("hasAuthority('administrator')")
    public Branch createBranch(@Argument Map<String, Object> input) {
        return branchService.create(input);
    }

    @MutationMapping
    @PreAuthorize("hasAuthority('administrator')")
    public Branch updateBranch(@Argument String id, @Argument Map<String, Object> input) {
        return branchService.update(UUID.fromString(id), input);
    }

    @MutationMapping
    @PreAuthorize("hasAuthority('administrator')")
    public boolean deleteBranch(@Argument String id) {
        return branchService.delete(UUID.fromString(id));
    }
}
