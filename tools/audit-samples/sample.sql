SELECT u.id, COUNT(*) AS n FROM dbo.users u WHERE u.name LIKE 'A%' AND u.age > 18 GROUP BY u.id;
