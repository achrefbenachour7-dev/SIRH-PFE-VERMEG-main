package com.vermeg.recruitment.controller;

import com.vermeg.recruitment.model.JobOffer;
import com.vermeg.recruitment.repository.JobOfferRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
public class JobOfferController {

    private final JobOfferRepository jobOfferRepository;

    public JobOfferController(JobOfferRepository jobOfferRepository) {
        this.jobOfferRepository = jobOfferRepository;
    }

    @GetMapping("/api/public/jobs")
    public List<JobOffer> publicJobs() {
        return jobOfferRepository.findByStatusOrderByCreatedAtDesc("PUBLISHED");
    }

    @PreAuthorize("hasAnyRole('HR_ADMIN','RECRUITER','MANAGER')")
    @PostMapping("/api/jobs")
    public ResponseEntity<?> create(@RequestBody Map<String, Object> dto) {
        JobOffer job = new JobOffer();
        job.setTitle(Objects.toString(dto.get("title"), ""));
        job.setDepartment(Objects.toString(dto.get("department"), ""));
        job.setDescription(Objects.toString(dto.get("description"), ""));
        job.setRequirements(Objects.toString(dto.get("requirements"), ""));
        job.setEligibilityCriteria(Objects.toString(dto.get("eligibility_criteria"), ""));
        job.setType(Objects.toString(dto.getOrDefault("type", "EXTERNAL"), "EXTERNAL").toUpperCase());
        job.setStatus(Objects.toString(dto.getOrDefault("status", "PUBLISHED"), "PUBLISHED").toUpperCase());
        job.setSalaryRange(Objects.toString(dto.get("salary_range"), ""));
        if (dto.get("closing_date") != null && !Objects.toString(dto.get("closing_date")).isBlank()) {
            job.setClosingDate(LocalDate.parse(Objects.toString(dto.get("closing_date"))));
        }
        return ResponseEntity.ok(jobOfferRepository.save(job));
    }
}