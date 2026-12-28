<?php

namespace YasmineHusain\SylvanBinary\DB;

use DateTimeZone;
use PDO;

/**
 * DB Class
 *
 * v1.0.0
 *
 * by @aslamhus
 *
 * To be used in conjunction with LogsheetsReader\Database\QueryBuilder
 *
 * DB, QueryBuilder and Search classes should all reference the same
 * query object. THe source of truth for the query object is in the database class.
 * Maniupalation of the query in subclasses will awlays reference this query object.
 *
 * To build a new query, you must call one of the methods in the DB class
 * or build a new query object and set it in the DB class with the setQuery method.
 *
 * In this way, the db class can manage the query object and ensure that it is valid,
 * has valid columns and tables, and can be executed. It also prevents queries from
 * being lost or overwritten.
 *
 *
 *
 *
 *
 * @example
 *  $db = new DB();
 * $db->searchLike('tracks', ['track','artist','album','label'], ['Miles','Davis']);
 * $results = $db->execute();
 */
class DB
{
    public PDO $pdo;
    private QueryBuilder $query;
    private array $columnAllowList = [];
    private array $tableAllowList = [];


    /**
     * Constructor
     *
     * @param array $columnAllowList - list of columns to allow in database queries
     * @param array $tableAllowList - list of tables to allow in database queries
     */
    public function __construct(array $tableAllowList = [], array $columnAllowList = [])
    {
        // set the allow lists
        $this->tableAllowList = $tableAllowList;
        $this->columnAllowList = $columnAllowList;
        // connect to the database
        $this->connect();
        // initialize the query


    }

    /**
     * Connect to the database
     *
     * @return void
     */
    private function connect()
    {

        // init the connection options
        $connect = [
            'host' => $_ENV['DB_HOST'],
            'db'   => $_ENV['DB_NAME'],
            'user' => $_ENV['DB_USER'],
            'pass' => $_ENV['DB_PASS'],
            'port' => $_ENV['DB_PORT'] ?? ''
        ];
        // add the port if it exists
        $port = $connect['port'] ? "port=" . $connect['port'] . ';' : '';
        // build the dsn
        $dsn = "mysql:host=" . $connect['host'] . ";" . $port . "dbname=" . $connect['db'] . ";charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        // connect to the database
        try {
            $this->pdo = new PDO($dsn, $connect['user'], $connect['pass'], $options);
            $offset = (new \DateTime('now', new \DateTimeZone('America/Vancouver')))->format('P');
            $this->pdo->exec("SET time_zone='$offset';");
        } catch (\PDOException $e) {
            throw new \PDOException("DB Connect error: " . $e->getMessage(), (int)$e->getCode());
        }
    }

    /**
     * Close the database connection
     *
     *
     * @return boolean - whether the connection existed was closed
     */
    public function close(): bool
    {
        if ($this->pdo) {
            unset($this->pdo);
            return true;
        }
        return false;
    }

    /**
     * Set or append to the allow lists
     *
     * @param array $tableAllowList - list of tables to allow in database queries
     * @param array $columnAllowList - list of columns to allow in database queries
     * @return void
     */
    public function setAllowList(array $tableAllowList = [], array $columnAllowList = [])
    {

        if (!empty($tableAllowList)) {
            $this->tableAllowList = array_merge($this->tableAllowList, $tableAllowList);
        }
        if (!empty($columnAllowList)) {
            $this->columnAllowList = array_merge($this->columnAllowList, $columnAllowList);
        }
    }

    /**
     * Allow a column in the database query
     *
     * @param string $column
     * @return DB
     */
    public function allowColumn(string $column): DB
    {
        if (!in_array($column, $this->columnAllowList)) {
            $this->columnAllowList[] = $column;
        }
        return $this;
    }


    /**
     * Allow a table in the database query
     *
     * @param string $table
     * @return DB
     */
    public function allowTable(string $table): DB
    {
        if (in_array($table, $this->tableAllowList)) {
            return $this;
        }
        return $this;
    }

    public function getPDO(): PDO
    {
        return $this->pdo;
    }

    public function setQuery(QueryBuilder $query): DB
    {
        $this->query = $query;
        return $this;
    }

    public function getQuery(): QueryBuilder
    {
        return $this->query;
    }

    /**
     * Select from a given table
     *
     * Creates a new query object
     *
     * @param string $table - the table to select from
     * @param array $columns - the columns to select
     * @param bool $distinct - whether to select only distinct results
     * @return QueryBuilder
     */
    public function select(string $table, array $columns = ['*'], bool $distinct = false): QueryBuilder
    {

        // build the query
        $this->query = new QueryBuilder($this->pdo);
        return $this->query->select($columns, $distinct)->from($table);
    }

    /**
     * Search the database for a given table and parameters
     * use the like operator. This is not a full text search.
     *
     * @param array $columns - columns to search
     * @param array $searchTerm - the search terms
     *
     * @return DB
     */
    public function searchLikeQuery(string $table, array $columns, array $searchTerms): DB
    {

        // validate the search term
        if (empty($searchTerms)) {
            throw new \Exception('Failed to perform database query - no search parameters provided');
        }
        $index = 0;
        foreach ($columns as $col) {
            foreach ($searchTerms as $term) {
                $query =  $this->query->where($col, 'LIKE', "%" . $term . "%");
                $index++;
            }
        }


        return  $this;
    }




    /**
     * Execute the current query
     *
     * @return array
     */
    public function execute(): array
    {

        // validate the table
        $this->isTableValid($this->query->getTable());
        // validate the columns to select
        $columns = $this->query->getColumns();
        foreach ($columns as $column) {
            $this->isColumnValid($column);
        }

        // validate the query
        if (empty($this->query)) {
            throw new DatabaseException('Failed to perform database query - no query set');
        }
        // execute the query
        try {
            // prepare the query in the QueryBuilder class
            $stmt = $this->query->prepare();
            // execute the query
            $stmt->execute();
        } catch (\Exception $e) {
            throw new DatabaseException('Failed to perform database query: ' . $e->getMessage());
        }
        // return the results
        return $stmt->fetchAll();
    }



    private function isTableValid(string $table): bool
    {
        if (
            $this->tableAllowList === ['*'] ||
            empty($this->tableAllowList) ||
            in_array('*', $this->tableAllowList) ||
            $table === '*'
        ) {
            return true;
        }
        if (!in_array($table, $this->tableAllowList)) {
            throw new DatabaseException("Table '$table' not allowed");
        }
        return true;
    }

    private function isColumnValid(string $column): bool
    {
        if (
            $this->columnAllowList === ['*'] ||
            empty($this->columnAllowList) ||
            in_array('*', $this->columnAllowList) ||
            $column === '*'
        ) {
            return true;
        }
        if (!in_array($column, $this->columnAllowList)) {
            throw new DatabaseException('Column not allowed: ' . $column . '');
        }
        return true;
    }

    public function getRowCount()
    {
        if (empty($this->query)) {
            throw new DatabaseException('No query set');
        }
        return $this->query->getRowCount();
    }

    /**
     * Get the last query
     *
     *
     * @param boolean $withParameters - whether to include the parameter values
     * @return string
     */
    public function getLastQuery(bool $withParameters = true): string
    {
        if (empty($this->query)) {
            throw new DatabaseException('No query set');
        }
        return $this->query->toString($withParameters);
    }

    public function getPerformance(): array
    {
        if (empty($this->query)) {
            throw new DatabaseException('No query set');
        }
        return $this->query->getPerformance();
    }
}


class DatabaseException extends \Exception
{
    public function __construct(string $message, int $code  = 0, ?\Throwable $previous = null)
    {
        $message = "Database Exception: " . $message;
        parent::__construct($message, $code, $previous);
    }
}
