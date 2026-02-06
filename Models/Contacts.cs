using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;

public class ContactsContext : DbContext
{
    public DbSet<Contact> Contacts { get; set; }

    public string DbPath { get; }

    public ContactsContext()
    {
        DbPath = Path.Join(Directory.GetCurrentDirectory(), "contacts.db");
    }

    public ContactsContext(DbContextOptions<ContactsContext> options) : base(options)
    {
        DbPath = Path.Join(Directory.GetCurrentDirectory(), "contacts.db");
    }

    // The following configures EF to create a Sqlite database file in the
    // special "local" folder for your platform.
    protected override void OnConfiguring(DbContextOptionsBuilder options)
    {
        if (!options.IsConfigured)
        {
            options.UseSqlite($"Data Source={DbPath}");
        }
    }
}

public class Contact
    {
        public int ContactId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string MobilePhone { get; set; } = string.Empty;
        public string? JobTitle { get; set; }
        public DateTime BirthDate { get; set; }
    }