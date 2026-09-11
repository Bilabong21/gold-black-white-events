package za.brcsa.model;

import jakarta.persistence.*;

@Entity
@Table(name = "church_groups")
public class ChurchGroup {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String slug;
    private String name;
    private String fullName;
    private String description;
    private String provinces; // comma-separated
    private String established;
    private String contactEmail;
    private Long branchId;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getProvinces() { return provinces; }
    public void setProvinces(String provinces) { this.provinces = provinces; }
    public String getEstablished() { return established; }
    public void setEstablished(String established) { this.established = established; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public Long getBranchId() { return branchId; }
    public void setBranchId(Long branchId) { this.branchId = branchId; }
}
