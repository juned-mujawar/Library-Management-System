
package com.example.library_management.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.library_management.entity.BorrowRecord;
import com.example.library_management.service.BorrowService;

@RestController
@RequestMapping("/api/borrow")
public class BorrowController {

    private final BorrowService borrowService;

    public BorrowController(BorrowService borrowService) {
        this.borrowService = borrowService;
    }

    // Issue Book
    @PostMapping("/{bookId}")
    public ResponseEntity<BorrowRecord> issueBook(
            @PathVariable Long bookId,
            Authentication authentication) {

        BorrowRecord record = borrowService.issueBook(
                bookId,
                authentication.getName()
        );

        return ResponseEntity.ok(record);
    }

    // Return Book
    @PutMapping("/return/{recordId}")
    public ResponseEntity<BorrowRecord> returnBook(
            @PathVariable Long recordId,
            Authentication authentication) {

        BorrowRecord record = borrowService.returnBook(
                recordId,
                authentication.getName()
        );

        return ResponseEntity.ok(record);
    }

    // View My Records
    @GetMapping("/my-records")
    public ResponseEntity<List<BorrowRecord>> getMyRecords(
            Authentication authentication) {

        return ResponseEntity.ok(
                borrowService.getMyRecords(authentication.getName())
        );
    }
}


