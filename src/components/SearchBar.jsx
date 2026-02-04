function SearchBar({ searchTerm, setSearchTerm }) {
    return (
        <div>
            <input type="text" 
            placeholder="Movie name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} 
            />
        </div>
    )
}

export default SearchBar;