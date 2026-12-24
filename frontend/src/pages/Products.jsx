import {useState, useEffect} from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

export default function Products() {
    const [products, setProducts] = useState([]);
    const navigate = useNavigate();


    useEffect(() => {
        axios.get('api/products')
        .then(response => {
            setProducts(response.data);
        })
        .catch(error => {
            console.error('Ошибка при получении продуктов:', error);
        });
    }, []);

    return (
        <div>
                <h1>Products Page</h1>
            <div>
            {products.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
            </div>
        </div>
    );
}