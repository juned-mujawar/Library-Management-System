
package com.example.library_management.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.library_management.entity.Book;
import com.example.library_management.entity.BorrowRecord;
import com.example.library_management.entity.BorrowStatus;
import com.example.library_management.entity.User;
import com.example.library_management.repository.BookRepository;
import com.example.library_management.repository.BorrowRepository;
import com.example.library_management.repository.UserRepository;

@Service
public class BorrowService {

    private final BorrowRepository borrowRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public BorrowService(
            BorrowRepository borrowRepository,
            BookRepository bookRepository,
            UserRepository userRepository) {

        this.borrowRepository = borrowRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    // Issue Book
    @Transactional
    public BorrowRecord issueBook(Long bookId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new RuntimeException("User not found"));

        Book book = bookRepository.findById(bookId)
                .orElseThrow(() ->
                    new RuntimeException("Book not found"));

        if (book.getQuantity() <= 0) {
            throw new RuntimeException("Book is not available");
        }

        book.setQuantity(book.getQuantity() - 1);
        bookRepository.save(book);

        BorrowRecord record = new BorrowRecord();
        record.setUser(user);
        record.setBook(book);
        record.setIssueDate(LocalDate.now());
        record.setStatus(BorrowStatus.ISSUED);

        return borrowRepository.save(record);
    }

    // Return Book
    @Transactional
    public BorrowRecord returnBook(Long recordId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new RuntimeException("User not found"));

        BorrowRecord record = borrowRepository.findById(recordId)
                .orElseThrow(() ->
                    new RuntimeException("Borrow record not found"));

        if (!record.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You cannot return another member's book");
        }

        if (record.getStatus() == BorrowStatus.RETURNED) {
            throw new RuntimeException("Book already returned");
        }

        Book book = record.getBook();
        book.setQuantity(book.getQuantity() + 1);

        record.setStatus(BorrowStatus.RETURNED);
        record.setReturnDate(LocalDate.now());

        bookRepository.save(book);

        return borrowRepository.save(record);
    }

    // View My Borrow Records
    public List<BorrowRecord> getMyRecords(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new RuntimeException("User not found"));

        return borrowRepository.findByUser(user);
    }
}

