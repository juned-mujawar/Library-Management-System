
package com.example.library_management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.library_management.entity.BorrowRecord;
import com.example.library_management.entity.User;

public interface BorrowRepository
        extends JpaRepository<BorrowRecord, Long> {

    List<BorrowRecord> findByUser(User user);

}
