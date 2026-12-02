
using Microsoft.AspNetCore.Mvc;
using StudentApi.Models;
using StudentApi.Repositories;
using Microsoft.AspNetCore.Authorization;

namespace StudentApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StudentsController : ControllerBase
{
    private readonly StudentRepository _repository;

    public StudentsController(StudentRepository repository)
    {
        _repository = repository;
    }

    // All authenticated users can view students
    [HttpGet]
    public async Task<IActionResult> GetStudents()
    {
        var students = await _repository.GetAllStudents();
        return Ok(students);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetStudent(int id)
    {
        var student = await _repository.GetStudentById(id);

        if (student == null)
            return NotFound();

        return Ok(student);
    }

    // Only Admin can add students
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> CreateStudent(Student student)
    {
        int newId = await _repository.CreateStudent(student);

        student.Id = newId;

        return CreatedAtAction(
            nameof(GetStudent),
            new { id = newId },
            student
        );
    }

    // Only Admin can update students
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateStudent(
        int id, Student student)
    {
        if (id != student.Id)
            return BadRequest("Student ID mismatch.");

        bool updated = await _repository.UpdateStudent(student);

        if (!updated)
            return NotFound();

        return NoContent();
    }

    // Only Admin can delete students
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteStudent(int id)
    {
        bool deleted = await _repository.DeleteStudent(id);

        if (!deleted)
            return NotFound();

        return NoContent();
    }
}
